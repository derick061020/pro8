<?php


    namespace App\Imports;

    use App\Models\Tenant\Item;
    use Carbon\Carbon;
    use Illuminate\Database\Eloquent\Builder;
    use Illuminate\Support\Collection;
    use Maatwebsite\Excel\Concerns\Importable;
    use Maatwebsite\Excel\Concerns\ToCollection;
    use Modules\Digemid\Models\CatDigemid;


    /**
     * Class CatalogImport
     *
     * @package App\Imports
     *
     */
    class CatalogImport implements ToCollection {
        use Importable;

        protected $data;
        /** @var array */
        protected $items;
        /** @var array */
        protected $updated;
        /** @var array */
        protected $news;

        /**
         * @return array
         */
        public function getUpdated()
        : array {
            if(empty($this->updated)) return [];
            return $this->updated;
        }

        /**
         * @param array $updated
         *
         * @return CatalogImport
         */
        public function setUpdated(array $updated)
        : CatalogImport {
            $this->updated = $updated;
            return $this;
        }

        /**
         * @return array
         */
        public function getNews()
        : array {
            if(empty($this->news)) return [];
            return $this->news;
        }

        /**
         * @param array $news
         *
         * @return CatalogImport
         */
        public function setNews(array $news)
        : CatalogImport {
            $this->news = $news;
            return $this;
        }

        /**
         * @return array
         */
        public function getItems()
        : array {
            return $this->items;
        }

        /**
         * @param array $items
         *
         * @return CatalogImport
         */
        public function setItems(array $items)
        : CatalogImport {
            $this->items = $items;
            return $this;
        }
        public function addItem(Item $item){
            $this->items[] = $item;
            return $this;
        }
        public function addUpdated(Item $item){
            $this->updated[] = $item;
            return $this;
        }
        public function addNew(Item $item){
            $this->news[] = $item;
            return $this;
        }


        /**
         * Enlaza las filas del catálogo DIGEMID con los productos que tienen ese Código DIGEMID.
         *
         * Solo se exige Cod_Prod: antes una fila con cualquier celda vacía se ignoraba sin aviso.
         * Los productos se cargan una sola vez (el catálogo oficial trae decenas de miles de filas).
         */
        public function collection(Collection $rows) {
            $items = Item::whereNotNull('cod_digemid')->where('cod_digemid', '!=', '')->get()
                ->keyBy(function ($item) {
                    return trim($item->cod_digemid);
                });
            $cats = CatDigemid::whereIn('item_id', $items->pluck('id'))->get()->keyBy('item_id');

            $total = 0;
            $registered = 0;
            $without_code = 0;
            $linked_codes = [];
            $now = Carbon::now()->format('Y-m-d H:i:s');

            foreach ($rows as $row) {
                /*
                 0 Cod_Prod, 1 Nom_Prod, 2 Concent, 3 Nom_Form_Farm, 4 Nom_Form_Farm_Simplif, 5 Presentac,
                 6 Fracciones, 7 Fec_Vcto_Reg_Sanitario, 8 Num_RegSan, 9 Nom_Titular, 10 Situacion
                */
                $cell = function ($index) use ($row) {
                    $value = $row[$index] ?? null;
                    $value = is_string($value) ? trim($value) : $value;
                    return ($value === '' ? null : $value);
                };
                $Cod_Prod = (string) $cell(0);

                // Encabezado o fila vacía
                if ($Cod_Prod === 'Cod_Prod' || ($Cod_Prod === '' && $cell(1) === null)) {
                    continue;
                }
                ++$total;
                if ($Cod_Prod === '') {
                    ++$without_code;
                    continue;
                }

                $item = $items->get($Cod_Prod);
                if (empty($item)) {
                    continue;
                }

                $Num_RegSan = $cell(8);
                if (empty($item->sanitary) && !empty($Num_RegSan)) {
                    $item->setSanitary($Num_RegSan)->push();
                }
                $this->addUpdated($item);

                $cat = $cats->get($item->id) ?? new CatDigemid(['item_id' => $item->id, 'cod_digemid' => $item->cod_digemid]);
                $cat->fill([
                    'nom_prod'               => $cell(1),
                    'concent'                => $cell(2),
                    'nom_form_farm'          => $cell(3),
                    'nom_form_farm_simplif'  => $cell(4),
                    'presentac'              => $cell(5),
                    'fracciones'             => $cell(6),
                    'fec_vcto_reg_sanitario' => $cell(7),
                    'num_reg_san'            => $Num_RegSan,
                    'nom_titular'            => $cell(9),
                    'active'                 => strtolower((string) $cell(10)) === 'act' ? 1 : 0,
                    'last_update'            => $now,
                ]);
                $cat->updatePrices();
                $cat->push();

                $linked_codes[$Cod_Prod] = true;
                ++$registered;
            }

            // Productos con Código DIGEMID que el archivo no trae: quedan sin enlazar
            $not_found = $items->filter(function ($item, $code) use ($linked_codes) {
                return !isset($linked_codes[$code]);
            })->map(function ($item, $code) {
                return $code . ' - ' . $item->description;
            })->values()->all();

            $this->data = compact('total', 'registered', 'without_code', 'not_found');
        }

        /**
         * Resumen para mostrar al usuario después de importar.
         */
        public function getSummary(): array {
            $data = $this->data ?? ['total' => 0, 'registered' => 0, 'without_code' => 0, 'not_found' => []];
            $details = [];
            if ($data['without_code'] > 0) {
                $details[] = $data['without_code'] . ' fila(s) del archivo sin Cod_Prod se ignoraron.';
            }
            if (count($data['not_found']) > 0) {
                $details[] = count($data['not_found']) . ' producto(s) con Código DIGEMID no están en el archivo y quedan sin enlazar:';
                foreach (array_slice($data['not_found'], 0, 10) as $line) {
                    $details[] = '• ' . $line;
                }
                if (count($data['not_found']) > 10) {
                    $details[] = '• y ' . (count($data['not_found']) - 10) . ' más.';
                }
            }

            return [
                'message' => $data['registered'] . ($data['registered'] === 1 ? ' producto enlazado' : ' productos enlazados')
                    . ' de ' . $data['total'] . ($data['total'] === 1 ? ' fila leída.' : ' filas leídas.'),
                'details' => $details,
                'total' => $data['total'],
                'registered' => $data['registered'],
            ];
        }
        public function getData() {
            return $this->data;
        }
    }
