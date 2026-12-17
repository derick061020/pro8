<?php

namespace Modules\Hotel\Http\Controllers;

use Illuminate\Routing\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Company;
use App\Models\Tenant\Person;
use App\Http\Controllers\Tenant\EmailController;
use Modules\Hotel\Emails\HotelReservationConfirmationMail;
use Modules\Hotel\Emails\HotelNewReservationNoticeMail;
use App\Models\Tenant\Catalogs\IdentityDocumentType;
use Modules\Hotel\Models\HotelRoom;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRentOrder;
use Modules\Hotel\Models\HotelRentItem;
use Modules\Hotel\Models\HotelBlogPost;
use Modules\Hotel\Models\HotelLandingSetting;
use Modules\Services\Data\DocumentApiResolver;
// Vive en la base del sistema: sirve para saber si el dominio por el que se
// entra es el del panel o uno de los dominios públicos del hotel.
use App\Models\System\Client;

/**
 * Landing pública de reservas de hotel.
 *
 * Sirve el template (tema Starhotel) y lo conecta con la base de datos del
 * tenant actual: las habitaciones se listan dinámicamente con sus imágenes,
 * amenidades, capacidad y tarifas reales; el cliente busca disponibilidad por
 * fechas, ve el detalle de la habitación y crea una reserva real (HotelRent)
 * que aparece en recepción/calendario.
 *
 * Las rutas NO requieren autenticación. Cada tenant resuelve su propia base de
 * datos por el dominio, así que la misma landing sirve a todos los tenants.
 */
class HotelLandingController extends Controller
{
    /** Resultado cacheado de isSystemHostname() para no repetir la consulta. */
    private $isSystemHostname = null;

    /** Hora estándar de entrada/salida si la reserva no especifica otra. */
    const DEFAULT_INPUT_TIME  = '14:00';
    const DEFAULT_OUTPUT_TIME = '12:00';

    /**
     * Index (/) del tenant.
     *
     * La web de reservas es la portada pública del tenant. Los usuarios
     * autenticados (administradores/recepción) se redirigen al panel para no
     * perder el flujo de trabajo; los visitantes anónimos ven la landing.
     */
    public function home(Request $request)
    {
        // El dominio del sistema (sistema.hotelbuendia.net) nunca muestra la
        // web pública, ni siquiera con ?preview=1: ahí sólo se entra a
        // trabajar. La web vive en los dominios propios del hotel.
        if ($this->isSystemHostname()) {
            return redirect(auth()->check() ? '/dashboard' : '/login');
        }

        // El personal logueado que entra al dominio va a su panel, salvo que
        // pida ver la web como la ve un cliente (?preview=1, que es el enlace
        // "Ver web" del editor).
        if (auth()->check() && !$request->boolean('preview')) {
            return redirect('/dashboard');
        }

        // Web de reservas desactivada en TODAS las sucursales: no se muestra la
        // landing (ni siquiera la principal). Se manda al login del sistema.
        if (!$this->webEnabled()) {
            return redirect('/login');
        }

        return $this->index($request);
    }

    /**
     * ¿Hay al menos una sucursal con la web de reservas habilitada?
     *
     * Si el administrador desactiva la web en todas las sucursales, la landing
     * pública deja de mostrarse por completo.
     */
    private function webEnabled()
    {
        // En el dominio del sistema la web pública no existe, haya o no
        // sucursales habilitadas. Así protege también al blog y a los
        // endpoints del buscador y la reserva.
        if ($this->isSystemHostname()) {
            return false;
        }

        return $this->enabledEstablishmentIds()->isNotEmpty();
    }

    /**
     * ¿El dominio por el que se entra es el del sistema?
     *
     * Un tenant puede tener varios dominios: el que queda registrado en el
     * cliente (sistema.hotelbuendia.net) es el del sistema, y los que se le
     * añaden después apuntando al mismo tenant (hotelbuendia.net, www....) son
     * la web pública del hotel. Antes no se distinguían y la portada pública
     * salía también en el dominio de trabajo.
     */
    private function isSystemHostname()
    {
        if ($this->isSystemHostname !== null) {
            return $this->isSystemHostname;
        }

        $current = app(\Hyn\Tenancy\Contracts\CurrentHostname::class);

        if (!$current) {
            // Sin hostname resuelto no hay web pública que servir.
            return $this->isSystemHostname = true;
        }

        try {
            $this->isSystemHostname = Client::where('hostname_id', $current->id)->exists();
        } catch (\Throwable $th) {
            // Ante cualquier problema se asume dominio de sistema: es preferible
            // mandar al login que exponer la web donde no toca.
            $this->isSystemHostname = true;
        }

        return $this->isSystemHostname;
    }

    /**
     * Render de la landing con las habitaciones reales del tenant.
     */
    public function index(Request $request)
    {
        // Sin ninguna sucursal habilitada la web pública no existe.
        if (!$this->webEnabled()) {
            return redirect(auth()->check() ? '/dashboard' : '/login');
        }

        $establishment   = $this->resolveEstablishment($request);
        $establishmentId = $establishment->id ?? null;
        $establishments  = $this->branches();
        $configuration   = Configuration::first();
        $rooms           = $this->roomsCollection($establishmentId);
        $featured        = $rooms->where('featured', true)->values();
        // Vista por defecto de la web: tipos de habitación, no el listado plano.
        $roomGroups      = $this->groupRoomsByCategory($rooms);
        $blogPosts       = $this->publishedPosts($establishmentId)->take(3);
        $settings        = $this->landingConfig($establishment);
        $documentTypes   = $this->identityDocumentTypes();

        return view('hotel::landing.index', compact('establishment', 'establishments', 'establishmentId', 'configuration', 'rooms', 'featured', 'roomGroups', 'blogPosts', 'settings', 'documentTypes'));
    }

    /**
     * Sucursal (establecimiento) activa de la web pública.
     *
     * Prioridad: parámetro `sucursal` (o `establishment_id`) de la petición ->
     * sesión -> primer establecimiento. La elección se recuerda en sesión para
     * que la navegación (blog, detalle) no mezcle sucursales. Un enlace con
     * `?sucursal=ID` es compartible y fija esa sucursal.
     */
    private function resolveEstablishment(Request $request = null)
    {
        $request = $request ?: request();
        $enabled = $this->enabledEstablishmentIds();
        $id      = $request->query('sucursal', $request->input('establishment_id'));

        $isEnabled = fn ($value) => $value && $enabled->contains((int) $value);

        if ($isEnabled($id)) {
            session(['hotel_landing_establishment' => (int) $id]);
        } else {
            $id = session('hotel_landing_establishment');
            if (!$isEnabled($id)) {
                session()->forget('hotel_landing_establishment');
                $id = null;
            }
        }

        $establishment = $id ? Establishment::find($id) : null;

        // Sin sucursal válida se usa la primera habilitada. Si todas están
        // deshabilitadas se devuelve null: la web pública no debe mostrarse
        // (los callers redirigen). No se hace fallback a la principal.
        if (!$establishment) {
            $firstEnabled  = $enabled->first();
            $establishment = $firstEnabled ? Establishment::find($firstEnabled) : null;
        }

        if ($establishment) {
            session(['hotel_landing_establishment' => $establishment->id]);
        }

        return $establishment;
    }

    /**
     * IDs de sucursales visibles en la web (todas menos las que se hayan
     * desactivado en su configuración con `web_enabled = false`).
     */
    private function enabledEstablishmentIds()
    {
        $all = Establishment::pluck('id')->map(fn ($v) => (int) $v);

        try {
            $disabled = HotelLandingSetting::all(['establishment_id', 'data'])
                ->filter(function ($s) {
                    $data = is_array($s->data) ? $s->data : [];
                    return array_key_exists('web_enabled', $data) && $data['web_enabled'] === false;
                })
                ->pluck('establishment_id')
                ->filter()
                ->map(fn ($v) => (int) $v)
                ->all();
        } catch (\Throwable $th) {
            $disabled = [];
        }

        return $all->reject(fn ($id) => in_array($id, $disabled, true))->values();
    }

    /**
     * Lista de sucursales visibles en la web para el selector.
     */
    private function branches()
    {
        return Establishment::select('id', 'description', 'address', 'trade_address')
            ->whereIn('id', $this->enabledEstablishmentIds()->all() ?: [0])
            ->orderBy('description')
            ->get();
    }

    /**
     * Configuración de personalización de la landing (fusionada con defaults),
     * lista para la vista. Nunca falla: si la tabla no existe todavía devuelve
     * los valores por defecto.
     */
    private function landingConfig($establishment = null)
    {
        try {
            $setting = HotelLandingSetting::forEstablishment($establishment->id ?? null);
            return HotelLandingSetting::mergeDefaults($setting && is_array($setting->data) ? $setting->data : []);
        } catch (\Throwable $th) {
            return HotelLandingSetting::mergeDefaults([]);
        }
    }

    /**
     * Página pública del blog: listado de todas las entradas publicadas.
     */
    public function blog(Request $request)
    {
        if (!$this->webEnabled()) {
            return redirect(auth()->check() ? '/dashboard' : '/login');
        }

        $establishment  = $this->resolveEstablishment($request);
        $establishments = $this->branches();
        $posts          = $this->publishedPosts($establishment->id ?? null);
        $settings       = $this->landingConfig($establishment);

        return view('hotel::landing.blog', compact('establishment', 'establishments', 'posts', 'settings'));
    }

    /**
     * Detalle público de una entrada del blog por su slug.
     */
    public function blogPost(Request $request, $slug)
    {
        if (!$this->webEnabled()) {
            return redirect(auth()->check() ? '/dashboard' : '/login');
        }

        $establishment  = $this->resolveEstablishment($request);
        $establishments = $this->branches();

        $post = HotelBlogPost::where('slug', $slug)
            ->where('published', true)
            ->first();

        if (!$post) {
            abort(404);
        }

        // Si la nota pertenece a otra sucursal, ajustar la sucursal activa a la
        // suya para que el resto de la web quede coherente.
        if ($post->establishment_id && $post->establishment_id !== ($establishment->id ?? null)) {
            $branch = Establishment::find($post->establishment_id);
            if ($branch) {
                $establishment = $branch;
                session(['hotel_landing_establishment' => $branch->id]);
            }
        }

        $recent = $this->publishedPosts($establishment->id ?? null)
            ->where('id', '!=', $post->id)
            ->take(4);

        $settings = $this->landingConfig($establishment);

        return view('hotel::landing.blog-post', compact('establishment', 'establishments', 'post', 'recent', 'settings'));
    }

    /**
     * Colección de entradas publicadas, ordenadas de la más reciente.
     */
    private function publishedPosts($establishmentId = null)
    {
        return HotelBlogPost::where('published', true)
            ->when($establishmentId, fn ($q) => $q->where('establishment_id', $establishmentId))
            ->where(function ($q) {
                $q->whereNull('published_at')
                  ->orWhere('published_at', '<=', Carbon::now());
            })
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * Buscar habitaciones disponibles para un rango de fechas.
     *
     * Devuelve JSON con las habitaciones libres (sin solapamiento con otras
     * reservas) e incluye el precio total estimado para el rango solicitado.
     */
    public function searchAvailability(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'checkin'  => 'required',
            'checkout' => 'required',
            'adults'   => 'nullable|numeric|min:1',
            'children' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Indica las fechas de entrada y salida.',
            ], 422);
        }

        $inDate  = $this->parseDate($request->checkin);
        $outDate = $this->parseDate($request->checkout);

        if (!$inDate || !$outDate) {
            return response()->json([
                'success' => false,
                'message' => 'Las fechas no tienen un formato válido.',
            ], 422);
        }

        // Horas de entrada/salida (se permite reservar el mismo día siempre que
        // la hora de salida sea posterior a la de entrada).
        $inTime  = $this->parseTime($request->checkin_time, self::DEFAULT_INPUT_TIME);
        $outTime = $this->parseTime($request->checkout_time, HotelSettingsController::checkoutTime());

        $newStart = Carbon::parse($inDate->format('Y-m-d') . ' ' . $inTime);
        $newEnd   = Carbon::parse($outDate->format('Y-m-d') . ' ' . $outTime);

        if ($newEnd->lte($newStart)) {
            return response()->json([
                'success' => false,
                'message' => 'La salida debe ser posterior a la entrada (revisa fecha y hora).',
            ], 422);
        }

        $adults   = (int) ($request->adults ?? 1);
        $children = (int) ($request->children ?? 0);
        $guests   = max(1, $adults + $children);
        $nights   = max(1, $inDate->copy()->startOfDay()->diffInDays($outDate->copy()->startOfDay()));

        $establishment = $this->resolveEstablishment($request);

        $rooms = $this->roomsCollection($establishment->id ?? null);

        // Filtro opcional por tipo de habitación (categoría) enviado desde la web.
        $categoryFilter = trim((string) $request->input('category'));
        if ($categoryFilter !== '') {
            $rooms = $rooms->filter(fn ($room) => $room['category'] === $categoryFilter)->values();
        }

        // La web pública SOLO muestra lo que se puede reservar en esas fechas.
        //
        // Las habitaciones ocupadas simplemente no aparecen: la ocupación del
        // hotel es información interna y no debe deducirse desde la web (antes
        // se listaban aparte con el motivo "Ocupada en esas fechas", lo que la
        // dejaba a la vista de cualquiera).
        //
        // Sí se distingue internamente el descarte por AFORO, porque no es
        // información del hotel sino de la propia búsqueda: si el visitante
        // pide para más personas de las que caben, conviene decírselo en vez
        // de dejarle una pantalla vacía.
        $available      = collect();
        $tooSmallCount  = 0;

        foreach ($rooms as $room) {
            if ($room['status'] === 'MANTENIMIENTO') {
                continue;
            }

            if ($room['capacity'] && $guests > $room['capacity']) {
                $tooSmallCount++;
                continue;
            }

            if (HotelRent::findOverlappingRent($room['id'], $newStart, $newEnd) !== null) {
                continue;
            }

            $room['nights'] = $nights;
            $room['total']  = round(($room['min_price'] ?? 0) * $nights, 2);

            $available->push($room);
        }

        // Ordenación pedida por el visitante.
        $available = $this->sortRoomResults($available, $request->input('sort'));

        // Si no queda nada libre, proponer las fechas más cercanas con
        // disponibilidad para la misma estancia (evita el callejón sin salida
        // de "no hay habitaciones" sin ninguna alternativa).
        $suggestions = $available->isEmpty()
            ? $this->suggestAlternativeDates($rooms, $inDate, $nights, $inTime, $outTime, $guests)
            : [];

        // Tipos de habitación presentes (para los filtros de la web).
        $categories = $rooms->pluck('category')->filter()->unique()->values();

        return response()->json([
            'success'       => true,
            'checkin'       => $inDate->format('d/m/Y'),
            'checkout'      => $outDate->format('d/m/Y'),
            'checkin_iso'   => $inDate->format('Y-m-d'),
            'checkout_iso'  => $outDate->format('Y-m-d'),
            'checkin_time'  => $inTime,
            'checkout_time' => $outTime,
            'nights'        => $nights,
            'adults'        => $adults,
            'children'      => $children,
            'guests'        => $guests,
            'count'         => $available->count(),
            'rooms'         => $available->values(),
            // Resultados agrupados por tipo de habitación: es lo que ve el
            // huésped por defecto (ver groupRoomsByCategory).
            'groups'        => $this->groupRoomsByCategory($available, $request->input('sort')),
            'categories'    => $categories,
            'suggestions'   => $suggestions,
            // Mensaje del estado vacío. Solo se concreta cuando el motivo es el
            // aforo pedido; si no hay sitio por ocupación se responde en
            // genérico, sin revelar cuántas habitaciones hay ocupadas.
            'empty_reason'  => $available->isEmpty() && $tooSmallCount > 0 && $guests > 1
                ? 'capacity'
                : null,
        ], 200);
    }

    /**
     * Agrupa habitaciones por tipo (categoría) para la web pública.
     *
     * Un huésped no reserva "la habitación 203": reserva un TIPO de habitación.
     * Mostrar el listado plano obligaba a comparar decenas de tarjetas casi
     * idénticas, así que la web muestra una tarjeta por tipo —con el precio
     * más bajo, cuántas quedan y sus características— y solo despliega las
     * habitaciones concretas si el visitante quiere elegir una.
     *
     * Dentro de cada grupo las habitaciones van de más barata a más cara, de
     * modo que la que se reserva por defecto es la mejor oferta del tipo.
     */
    private function groupRoomsByCategory($rooms, $sort = null)
    {
        return collect($rooms)
            ->groupBy(fn ($room) => $room['category'] ?: 'Habitación')
            ->map(function ($group, $category) {
                $sorted = $group
                    ->sortBy(fn ($r) => [$r['min_price'] ?? 0, $r['name'] ?? ''])
                    ->values();

                // Habitación representativa: la más barata con imagen propia;
                // si ninguna tiene foto, la más barata sin más.
                $representative = $sorted->first(fn ($r) => !empty($r['main_image'])) ?: $sorted->first();

                $prices = $sorted->pluck('min_price')->filter(fn ($p) => $p > 0);

                return [
                    'category'          => $category,
                    'count'             => $sorted->count(),
                    'min_price'         => (float) ($prices->min() ?? 0),
                    'max_price'         => (float) ($prices->max() ?? 0),
                    'nights'            => $representative['nights'] ?? null,
                    'total'             => $sorted->min('total'),
                    // Aforo máximo del tipo: es el dato que decide si le sirve.
                    'capacity'          => (int) $sorted->max('capacity'),
                    'beds'              => $representative['beds'] ?? null,
                    'size'              => $representative['size'] ?? null,
                    'featured'          => (bool) $sorted->contains(fn ($r) => !empty($r['featured'])),
                    'description'       => $representative['short_description'] ?: ($representative['description'] ?? null),
                    'amenities'         => $representative['amenities'] ?? [],
                    'main_image'        => $representative['main_image'] ?? null,
                    'images'            => $representative['images'] ?? [],
                    // Habitación que se reserva si el huésped no elige una
                    // concreta (la más barata del tipo).
                    'default_room_id'   => $sorted->first()['id'] ?? null,
                    'rooms'             => $sorted->all(),
                ];
            })
            ->pipe(fn ($groups) => $this->sortGroups($groups->values(), $sort))
            ->values();
    }

    /**
     * Ordena los grupos con el mismo criterio elegido para las habitaciones.
     */
    private function sortGroups($groups, $sort)
    {
        switch ($sort) {
            case 'price_desc':
                return $groups->sortByDesc(fn ($g) => $g['min_price'])->values();
            case 'capacity_desc':
                return $groups->sortByDesc(fn ($g) => $g['capacity'])->values();
            case 'price_asc':
                return $groups->sortBy(fn ($g) => $g['min_price'])->values();
            case 'featured':
            default:
                return $groups
                    ->sortBy(fn ($g) => [$g['featured'] ? 0 : 1, $g['min_price']])
                    ->values();
        }
    }

    /**
     * Ordena los resultados de la búsqueda según la preferencia del visitante.
     * Por defecto: destacadas primero y luego por precio ascendente.
     */
    private function sortRoomResults($rooms, $sort)
    {
        switch ($sort) {
            case 'price_desc':
                return $rooms->sortByDesc(fn ($r) => $r['min_price'] ?? 0)->values();
            case 'capacity_desc':
                return $rooms->sortByDesc(fn ($r) => $r['capacity'] ?? 0)->values();
            case 'price_asc':
                return $rooms->sortBy(fn ($r) => $r['min_price'] ?? 0)->values();
            case 'featured':
            default:
                return $rooms
                    ->sortBy(fn ($r) => [$r['featured'] ? 0 : 1, $r['min_price'] ?? 0])
                    ->values();
        }
    }

    /**
     * Busca las fechas de entrada más cercanas (hasta 30 días hacia adelante)
     * en las que haya al menos una habitación libre para la misma estancia.
     *
     * @return array<int, array{checkin:string, checkout:string, label:string, rooms:int}>
     */
    private function suggestAlternativeDates($rooms, Carbon $inDate, $nights, $inTime, $outTime, $guests, $maxSuggestions = 3, $horizonDays = 30)
    {
        // Solo habitaciones operativas y con aforo suficiente: no tiene sentido
        // proponer otra fecha para una habitación que nunca podría servir.
        $candidates = $rooms->filter(function ($room) use ($guests) {
            if ($room['status'] === 'MANTENIMIENTO') return false;
            if ($room['capacity'] && $guests > $room['capacity']) return false;
            return true;
        })->values();

        if ($candidates->isEmpty()) {
            return [];
        }

        $suggestions = [];

        for ($offset = 1; $offset <= $horizonDays && count($suggestions) < $maxSuggestions; $offset++) {
            $tryIn  = $inDate->copy()->addDays($offset);
            $tryOut = $tryIn->copy()->addDays($nights);

            $start = Carbon::parse($tryIn->format('Y-m-d') . ' ' . $inTime);
            $end   = Carbon::parse($tryOut->format('Y-m-d') . ' ' . $outTime);

            $free = $candidates->filter(function ($room) use ($start, $end) {
                return HotelRent::findOverlappingRent($room['id'], $start, $end) === null;
            });

            if ($free->isEmpty()) {
                continue;
            }

            $suggestions[] = [
                'checkin'   => $tryIn->format('Y-m-d'),
                'checkout'  => $tryOut->format('Y-m-d'),
                'label'     => $tryIn->format('d/m/Y') . ' → ' . $tryOut->format('d/m/Y'),
                'rooms'     => $free->count(),
                'min_price' => round((float) $free->min('min_price'), 2),
            ];
        }

        return $suggestions;
    }

    /**
     * Detalle de una habitación para el modal de la landing. Si se envían
     * fechas (checkin/checkout) calcula también el total estimado y si está
     * libre en ese rango.
     */
    public function roomDetail(Request $request, $id)
    {
        $establishment = $this->resolveEstablishment($request);
        $room = $this->roomsCollection($establishment->id ?? null)->firstWhere('id', (int) $id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Habitación no encontrada.',
            ], 404);
        }

        $inDate  = $this->parseDate($request->query('checkin'));
        $outDate = $this->parseDate($request->query('checkout'));

        $inTime  = $this->parseTime($request->query('checkin_time'), self::DEFAULT_INPUT_TIME);
        $outTime = $this->parseTime($request->query('checkout_time'), HotelSettingsController::checkoutTime());

        $newStart = ($inDate && $outDate) ? Carbon::parse($inDate->format('Y-m-d') . ' ' . $inTime) : null;
        $newEnd   = ($inDate && $outDate) ? Carbon::parse($outDate->format('Y-m-d') . ' ' . $outTime) : null;

        if ($newStart && $newEnd && $newEnd->gt($newStart)) {
            $nights = max(1, $inDate->copy()->startOfDay()->diffInDays($outDate->copy()->startOfDay()));

            $room['nights']    = $nights;
            $room['total']     = round(($room['min_price'] ?? 0) * $nights, 2);
            $room['available'] = HotelRent::findOverlappingRent($room['id'], $newStart, $newEnd) === null;
        }

        return response()->json([
            'success' => true,
            'room'    => $room,
        ], 200);
    }

    /**
     * Consulta pública de DNI/RUC para autocompletar los datos del huésped.
     * Reutiliza el proveedor configurado por el tenant (apiperu / sunat).
     */
    public function documentLookup($type, $number)
    {
        $type   = strtolower($type) === 'ruc' ? 'ruc' : 'dni';
        $number = preg_replace('/\D/', '', $number);

        if (($type === 'dni' && strlen($number) !== 8) || ($type === 'ruc' && strlen($number) !== 11)) {
            return response()->json([
                'success' => false,
                'message' => $type === 'dni' ? 'El DNI debe tener 8 dígitos.' : 'El RUC debe tener 11 dígitos.',
            ], 422);
        }

        try {
            $result = (new DocumentApiResolver())->service($type, $number);

            if (!empty($result['success']) && !empty($result['data'])) {
                return response()->json([
                    'success' => true,
                    'data'    => $result['data'],
                ], 200);
            }

            return response()->json([
                'success' => false,
                'message' => 'No se encontraron datos para el documento indicado.',
            ], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'No se pudo consultar el documento en este momento.',
            ], 200);
        }
    }

    /**
     * Tipos de documento de identidad disponibles para el formulario de reserva
     * de la web. Son EXACTAMENTE los mismos que ofrece el sistema al registrar un
     * cliente (DNI, RUC, Carnet de extranjería, Pasaporte, etc.). Si por cualquier
     * motivo no se pueden leer del catálogo del tenant, se usa una lista mínima
     * para no romper la web.
     */
    private function identityDocumentTypes()
    {
        try {
            $types = IdentityDocumentType::whereActive()
                ->get(['id', 'description'])
                ->map(fn ($t) => ['id' => (string) $t->id, 'description' => $t->description])
                ->values();

            if ($types->isNotEmpty()) {
                return $types;
            }
        } catch (\Throwable $th) {
            // Catálogo no disponible: se usa el fallback de abajo.
        }

        return collect([
            ['id' => '1', 'description' => 'DNI'],
            ['id' => '6', 'description' => 'RUC'],
            ['id' => '4', 'description' => 'Carnet de extranjería'],
            ['id' => '7', 'description' => 'Pasaporte'],
        ]);
    }

    /**
     * Normaliza el tipo de documento recibido del formulario (que puede llegar
     * como código del catálogo -1, 6, 4, 7...- o como los alias antiguos
     * "dni"/"ruc") al id de identity_document_type usado por el sistema.
     */
    private function normalizeDocumentType($value)
    {
        $value = strtolower(trim((string) $value));
        $map = ['dni' => '1', 'ruc' => '6', 'ce' => '4', 'pasaporte' => '7', 'passport' => '7'];

        return $map[$value] ?? strtoupper((string) $value);
    }

    /**
     * Registrar una reserva enviada desde la landing.
     *
     * Crea (o reutiliza) la ficha de cliente cuando se envía documento, y genera
     * un HotelRent real con su orden e ítem de habitación.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'            => 'required|string|max:191',
            'email'           => 'nullable|email',
            'telephone'       => 'nullable|string|max:30',
            'document_type'   => 'nullable|string|max:5',
            'document_number' => 'nullable|string|max:20',
            'room'            => 'required|numeric',
            'checkin'         => 'required',
            'checkout'        => 'required',
            'adults'          => 'nullable|numeric|min:1',
            'children'        => 'nullable|numeric|min:0',
            'payment_method'  => 'nullable|string|max:60',
            'notes'           => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return $this->alert('danger', 'Completa tu nombre, la habitación y las fechas de entrada/salida.');
        }

        $inDate  = $this->parseDate($request->checkin);
        $outDate = $this->parseDate($request->checkout);

        if (!$inDate || !$outDate) {
            return $this->alert('danger', 'Las fechas no tienen un formato válido.');
        }

        // Horas de entrada/salida elegidas por el huésped (se admite el mismo día).
        $inTime  = $this->parseTime($request->checkin_time, self::DEFAULT_INPUT_TIME);
        $outTime = $this->parseTime($request->checkout_time, HotelSettingsController::checkoutTime());

        $newStart = Carbon::parse($inDate->format('Y-m-d') . ' ' . $inTime);
        $newEnd   = Carbon::parse($outDate->format('Y-m-d') . ' ' . $outTime);

        if ($newEnd->lte($newStart)) {
            return $this->alert('danger', 'La salida debe ser posterior a la entrada (revisa fecha y hora).');
        }

        DB::connection('tenant')->beginTransaction();
        try {
            $room = HotelRoom::with('category', 'rates.rate')->find($request->room);

            if (!$room || !$room->active || !$room->web_visible) {
                DB::connection('tenant')->rollBack();
                return $this->alert('danger', 'La habitación seleccionada no está disponible.');
            }
            if ($room->status === 'MANTENIMIENTO') {
                DB::connection('tenant')->rollBack();
                return $this->alert('danger', 'La habitación está en mantenimiento y no puede reservarse.');
            }

            $conflict = HotelRent::findOverlappingRent($room->id, $newStart, $newEnd);
            if ($conflict) {
                DB::connection('tenant')->rollBack();
                $cStart = Carbon::parse($conflict->input_date . ' ' . ($conflict->input_time ?: self::DEFAULT_INPUT_TIME))->format('d/m/Y');
                $cEnd   = Carbon::parse($conflict->output_date . ' ' . ($conflict->output_time ?: HotelSettingsController::checkoutTime()))->format('d/m/Y');
                return $this->alert('danger', "La habitación ya está reservada del {$cStart} al {$cEnd}. Elige otras fechas.");
            }

            $adults   = (int) ($request->adults ?? 1);
            $children = (int) ($request->children ?? 0);

            if ($room->capacity && ($adults + $children) > $room->capacity) {
                DB::connection('tenant')->rollBack();
                return $this->alert('danger', "Esta habitación admite hasta {$room->capacity} huésped(es).");
            }

            $roomRate  = $room->rates->first();
            $nights    = max(1, $inDate->copy()->startOfDay()->diffInDays($outDate->copy()->startOfDay()));
            // El precio personalizado de la web tiene prioridad sobre la tarifa,
            // para que el cobro coincida con el precio mostrado en la landing.
            $unitPrice = $room->web_price > 0
                ? (float) $room->web_price
                : (float) ($roomRate->price ?? 0);
            $total     = round($unitPrice * $nights, 2);

            // Cliente: si hay documento, crea/reutiliza la ficha real; si no,
            // queda como huésped externo (customer_id = 0).
            [$customerId, $customerData] = $this->resolveCustomer($request);

            // Método de pago elegido por el huésped en la web (Yape, transferencia
            // bancaria, efectivo, etc.). No hay columna propia para él, así que se
            // deja registrado en las notas para que recepción lo vea al confirmar.
            $paymentMethod = $this->resolvePaymentMethod($request->payment_method);

            $notes = 'Reserva web (landing)';
            if ($paymentMethod) {
                $notes .= ' · Pago: ' . $paymentMethod;
            }
            if ($request->notes) {
                $notes .= ' · ' . $request->notes;
            }

            $rent = HotelRent::create([
                'customer_id'      => $customerId,
                'customer'         => $customerData,
                'notes'            => $notes,
                'adults'           => $adults,
                'children'         => $children,
                'towels'           => 1,
                'hotel_room_id'    => $room->id,
                'hotel_rate_id'    => $roomRate->hotel_rate_id ?? null,
                // Precio unitario (por noche) con el que se creó la reserva. Se
                // guarda para que al editar/gestionar la reserva en recepción se
                // muestre y conserve el precio real mostrado en la web.
                'rental_price'     => $unitPrice,
                'duration'         => $nights,
                'quantity_persons' => $adults + $children,
                'data_persons'     => null,
                'payment_status'   => 'DEBT',
                'input_date'       => $inDate->format('Y-m-d'),
                'input_time'       => $inTime,
                'output_date'      => $outDate->format('Y-m-d'),
                'output_time'      => $outTime,
                'is_reserve'       => true,
                'status'           => 'ACTIVE',
                'establishment_id' => $room->establishment_id,
            ]);

            $order = new HotelRentOrder();
            $order->hotel_rent_id    = $rent->id;
            $order->order_number     = 1;
            $order->order_status     = 'DEBT';
            $order->establishment_id = $room->establishment_id;
            $order->save();

            $description = trim(($room->category->description ?? 'Habitación') . ' ' . $room->name);

            $item = new HotelRentItem();
            $item->type                = 'HAB';
            $item->hotel_rent_id       = $rent->id;
            $item->item_id             = $room->item_id;
            $item->item                = [
                'item_id'     => $room->item_id,
                'description' => $description,
                'quantity'    => $nights,
                'unit_price'  => $unitPrice,
                'total'       => $total,
                'item'        => [
                    'description'      => $description,
                    'name_product_pdf' => $description,
                    'unit_price'       => $unitPrice,
                ],
            ];
            $item->quantity            = $nights;
            $item->unit_price          = $unitPrice;
            $item->total               = $total;
            $item->payment_status      = 'DEBT';
            $item->hotel_rent_order_id = $order->id;
            $item->save();

            DB::connection('tenant')->commit();

            // Comunicación por correo (confirmación al huésped + aviso al hotel).
            // Nunca debe romper la reserva: cualquier fallo de SMTP se ignora.
            $this->sendReservationEmails([
                'rent'          => $rent,
                'room'          => $room,
                'description'   => $description,
                'inDate'        => $inDate,
                'outDate'       => $outDate,
                'inTime'        => $inTime,
                'outTime'       => $outTime,
                'nights'        => $nights,
                'unitPrice'     => $unitPrice,
                'total'         => $total,
                'adults'        => $adults,
                'children'      => $children,
                'paymentMethod' => $paymentMethod,
                'guestName'     => trim($request->name),
                'guestEmail'    => $request->email,
                'guestPhone'    => $request->telephone,
                'guestDocument' => trim((string) $request->document_number),
                'guestNotes'    => trim((string) $request->notes),
            ]);

            $guestEmail = trim((string) $request->email);
            $emailNote  = ($guestEmail !== '' && filter_var($guestEmail, FILTER_VALIDATE_EMAIL))
                ? ' Te enviamos un correo de confirmación con el detalle.'
                : '';

            $msg = '¡Reserva registrada para ' . e($description) . ' del '
                . $inDate->format('d/m/Y') . ' al ' . $outDate->format('d/m/Y')
                . ($total > 0 ? ' (estimado: S/ ' . number_format($total, 2) . ')' : '')
                . '. El hotel se pondrá en contacto contigo para confirmar.' . $emailNote;

            return $this->alert('success', $msg);
        } catch (\Throwable $th) {
            DB::connection('tenant')->rollBack();
            return $this->alert('danger', 'No se pudo registrar la reserva. Inténtalo de nuevo.');
        }
    }

    /**
     * Envía los correos de la reserva web:
     *   - Confirmación (comprobante) al huésped, si dejó un correo válido.
     *   - Aviso interno al hotel (correo del establecimiento).
     *
     * Se ejecuta siempre en un try/catch: un fallo de SMTP jamás debe afectar
     * a la reserva, que ya está confirmada en la base de datos.
     */
    private function sendReservationEmails(array $ctx)
    {
        try {
            $room = $ctx['room'];
            $establishment = Establishment::find($room->establishment_id);

            $company   = Company::first();
            $hotelName = ($company && $company->name)
                ? $company->name
                : ($establishment->description ?? 'Hotel');

            $settings = $this->landingConfig($establishment);
            $accent   = $this->colorHex($settings['color'] ?? null);

            $hotel = [
                'name'    => $hotelName,
                'address' => $establishment->address ?? null,
                'email'   => $establishment->email ?? null,
                'phone'   => $establishment->telephone ?? null,
                'accent'  => $accent,
            ];

            $adults   = (int) $ctx['adults'];
            $children = (int) $ctx['children'];
            $guests   = $adults . ' adulto' . ($adults === 1 ? '' : 's');
            if ($children > 0) {
                $guests .= ' · ' . $children . ' niño' . ($children === 1 ? '' : 's');
            }

            $reservation = [
                'code'           => 'RES-' . str_pad((string) $ctx['rent']->id, 6, '0', STR_PAD_LEFT),
                'room'           => $ctx['description'],
                'checkin_date'   => $ctx['inDate']->format('d/m/Y'),
                'checkin_time'   => $ctx['inTime'],
                'checkout_date'  => $ctx['outDate']->format('d/m/Y'),
                'checkout_time'  => $ctx['outTime'],
                'nights'         => (int) $ctx['nights'],
                'guests_label'   => $guests,
                'currency'       => 'S/',
                'total'          => (float) $ctx['total'],
                'payment_method' => $ctx['paymentMethod'],
                'notes'          => $ctx['guestNotes'] ?: null,
                'guest_name'     => $ctx['guestName'],
                'guest_email'    => $ctx['guestEmail'],
                'guest_phone'    => $ctx['guestPhone'],
                'guest_document' => $ctx['guestDocument'] ?: null,
            ];

            // Confirmación al huésped (sólo si dejó un correo).
            $guestEmail = trim((string) $ctx['guestEmail']);
            if ($guestEmail !== '' && filter_var($guestEmail, FILTER_VALIDATE_EMAIL)) {
                EmailController::SendMail(
                    $guestEmail,
                    new HotelReservationConfirmationMail($reservation, $hotel),
                    $ctx['rent']->id
                );
            }

            // Aviso interno al hotel.
            $hotelEmail = trim((string) ($establishment->email ?? ''));
            if ($hotelEmail !== '' && filter_var($hotelEmail, FILTER_VALIDATE_EMAIL)) {
                EmailController::SendMail(
                    $hotelEmail,
                    new HotelNewReservationNoticeMail($reservation, $hotel),
                    $ctx['rent']->id
                );
            }
        } catch (\Throwable $th) {
            // Silencioso a propósito: la reserva ya está creada.
            \Log::channel('emails')->error('Reserva web: fallo al enviar correo. ' . $th->getMessage());
        }
    }

    /**
     * Traduce el nombre de color del tema de la landing a su hex, para usarlo
     * como color de acento en los correos. Réplica del mapa del editor web.
     */
    private function colorHex($name)
    {
        $map = [
            'turquoise' => '#1abc9c', 'blue' => '#3498db', 'green' => '#2ecc71',
            'orange'    => '#e67e22', 'purple' => '#9b59b6', 'red' => '#e74c3c',
            'brown'     => '#8d6e63', 'black' => '#2c3e50',
        ];

        return $map[$name] ?? '#1abc9c';
    }

    /**
     * Normaliza el método de pago elegido en la web a una de las etiquetas
     * permitidas. Cualquier valor desconocido (o vacío) se descarta para no
     * guardar texto arbitrario en las notas de la reserva.
     */
    private function resolvePaymentMethod($value)
    {
        $value = trim((string) $value);
        if ($value === '') {
            return null;
        }

        $allowed = ['Efectivo', 'Yape', 'Plin', 'Transferencia bancaria', 'Tarjeta'];

        foreach ($allowed as $method) {
            if (strcasecmp($method, $value) === 0) {
                return $method;
            }
        }

        return null;
    }

    /**
     * Resuelve el cliente de la reserva.
     *
     * @return array{0:int,1:array} [customer_id, customer_json]
     */
    private function resolveCustomer(Request $request)
    {
        $name      = trim($request->name);
        $email     = $request->email;
        $telephone = $request->telephone;
        $identityTypeId = $this->normalizeDocumentType($request->document_type);
        // DNI/RUC son numéricos; los demás documentos (pasaporte, carnet de
        // extranjería, etc.) pueden ser alfanuméricos, así que no se les quita
        // los caracteres no numéricos.
        $isNumericDoc = in_array($identityTypeId, ['1', '6'], true);
        $rawNumber = trim((string) $request->document_number);
        $number    = $isNumericDoc ? preg_replace('/\D/', '', $rawNumber) : $rawNumber;

        $customerData = [
            'name'                      => $name,
            'email'                     => $email,
            'telephone'                 => $telephone,
            'number'                    => $number ?: null,
            'identity_document_type_id' => $identityTypeId,
            'address'                   => null,
        ];

        // Validación de longitud sólo para los documentos con formato fijo. El
        // resto (pasaporte, carnet, etc.) sólo requiere que haya algún número.
        $validDoc = false;
        if ($identityTypeId === '1') {
            $validDoc = strlen($number) === 8;
        } elseif ($identityTypeId === '6') {
            $validDoc = strlen($number) === 11;
        } else {
            $validDoc = strlen($number) >= 3;
        }

        // Sin documento válido -> huésped externo sin ficha de cliente.
        if (!$validDoc) {
            return [0, $customerData];
        }

        try {
            $person = Person::where('type', 'customers')
                ->where('number', $number)
                ->first();

            if (!$person) {
                $person = new Person();
                $person->type                      = 'customers';
                $person->identity_document_type_id = $identityTypeId;
                $person->number                    = $number;
                $person->name                      = $name;
                $person->country_id                = 'PE';
                $person->email                     = $email;
                $person->telephone                 = $telephone;
                $person->save();
            }

            $customerData['id']                        = $person->id;
            $customerData['number']                    = $person->number;
            $customerData['name']                      = $person->name ?: $name;
            $customerData['address']                   = $person->address;
            $customerData['identity_document_type_id'] = $person->identity_document_type_id;
            // `description` es lo que muestra el selector de clientes en recepción.
            $customerData['description']               = $person->description
                ?? trim($person->number . ' - ' . ($person->name ?: $name), ' -');

            return [$person->id, $customerData];
        } catch (\Throwable $th) {
            // Si por cualquier motivo no se puede crear la ficha de cliente,
            // la reserva continúa como huésped externo (no se pierde la reserva).
            return [0, $customerData];
        }
    }

    /**
     * Colección de habitaciones activas con su info de cara a la landing.
     */
    private function roomsCollection($establishmentId = null)
    {
        return HotelRoom::with('category', 'floor', 'rates.rate')
            ->where('active', true)
            // Ocultar habitaciones marcadas como NO visibles en la web. Se
            // mantienen activas y operativas en el sistema (recepción, etc.).
            ->where('web_visible', true)
            ->when($establishmentId, fn ($q) => $q->where('establishment_id', $establishmentId))
            ->orderBy('name')
            ->get()
            ->map(function ($room) {
                $rates = $room->rates->map(function ($rr) {
                    return [
                        'hotel_rate_id' => $rr->hotel_rate_id,
                        'description'   => $rr->rate->description ?? 'Tarifa',
                        'price'         => (float) $rr->price,
                    ];
                })->values();

                $images = $room->image_urls;

                // Precio "desde" para la landing: el precio personalizado de la
                // web tiene prioridad; si no está definido, se usa el mínimo de
                // las tarifas asignadas.
                $webPrice = $room->web_price ? (float) $room->web_price : null;
                $minPrice = $webPrice ?? ($rates->min('price') ?? 0);

                return [
                    'id'                => $room->id,
                    'name'              => $room->name,
                    'category'          => $room->category->description ?? 'Habitación',
                    'floor'             => $room->floor->description ?? null,
                    'description'       => $room->description,
                    'short_description' => $room->short_description,
                    'status'            => $room->status,
                    'capacity'          => $room->capacity ? (int) $room->capacity : null,
                    'beds'              => $room->beds,
                    'size'              => $room->size ? (int) $room->size : null,
                    'featured'          => (bool) $room->featured,
                    'amenities'         => is_array($room->amenities) ? array_values($room->amenities) : [],
                    'images'            => $images,
                    'main_image'        => count($images) ? $images[0] : null,
                    'rates'             => $rates,
                    'web_price'         => $webPrice,
                    'min_price'         => $minPrice,
                ];
            });
    }

    /**
     * Parsear la fecha del formulario (dd/mm/yyyy o yyyy-mm-dd) de forma tolerante.
     */
    private function parseDate($value)
    {
        $value = trim((string) $value);
        if ($value === '') {
            return null;
        }
        foreach (['d/m/Y', 'd-m-Y', 'Y-m-d'] as $fmt) {
            try {
                $d = Carbon::createFromFormat($fmt, $value);
                if ($d) {
                    return $d->startOfDay();
                }
            } catch (\Throwable $e) {
                // probar siguiente formato
            }
        }
        return null;
    }

    /**
     * Normaliza una hora "HH:MM" recibida del formulario. Si no es válida se
     * devuelve el valor por defecto (hora estándar de entrada/salida).
     */
    private function parseTime($value, $default)
    {
        if (preg_match('/^(\d{1,2}):(\d{2})$/', trim((string) $value), $m)) {
            $h = (int) $m[1];
            $min = (int) $m[2];
            if ($h >= 0 && $h <= 23 && $min >= 0 && $min <= 59) {
                return sprintf('%02d:%02d', $h, $min);
            }
        }

        return $default;
    }

    /**
     * Fragmento HTML de alerta, con el mismo estilo del template.
     */
    private function alert($type, $message)
    {
        $html = '<div class="alert alert-' . $type . ' alert-dismissable">'
            . '<button type="button" class="close" data-dismiss="alert" aria-hidden="true">&times;</button>'
            . e($message) . '</div>';

        return response($html, 200)->header('Content-Type', 'text/html');
    }
}
