<?php

    namespace Modules\Hotel\Models;

    use App\Models\Tenant\Item;
    use App\Models\Tenant\ModelTenant;
    use Carbon\Carbon;
    use Hyn\Tenancy\Traits\UsesTenantConnection;
    use Illuminate\Database\Eloquent\Builder;
    use Illuminate\Database\Eloquent\Collection;
    use App\Models\Tenant\Person;
    use Modules\Hotel\Models\HotelRoomRate;
    use App\Models\Tenant\Establishment;
    use Modules\Hotel\Models\HotelRentOrder;

    /**
     * Class \Modules\Hotel\Models\HotelRent
     *
     * @property int                                  $id
     * @property int                                  $customer_id
     * @property string                               $customer
     * @property string|null                          $notes
     * @property int                                  $towels
     * @property int                                  $hotel_room_id
     * @property int                                  $duration
     * @property int                                  $quantity_persons
     * @property Carbon|null                          $input_date
     * @property string|null                          $input_time
     * @property string                               $payment_status
     * @property Carbon                               $output_date
     * @property string                               $output_time
     * @property Carbon|null                          $rental_date_time
     * @property decimal|null                         $rental_price
     * @property string|null                          $rental_period_type
     * @property bool                                 $is_reserve
     * @property int                                  $arrears
     * @property string                               $status
     * @property Carbon|null                          $created_at
     * @property Carbon|null                          $updated_at
     * @property Collection|Item[]                    $items
     * @property Collection|Item[]                    $products
     * @method static Builder|HotelRent newModelQuery()
     * @method static Builder|HotelRent newQuery()
     * @method static Builder|HotelRent query()
     * @method static Builder|HotelRent SearchByDate()
     * @mixin ModelTenant
     * @mixin \Eloquent
     * @property-read int|null                        $items_count
     * @property-read int|null                        $products_count
     * @property-read \Modules\Hotel\Models\HotelRoom $room
     */
    class HotelRent extends ModelTenant
    {
        use UsesTenantConnection;

        protected static function booted()
        {
            // Celular del titular y fichas de los acompañantes (pedido de Junior, 19/12/2026)
            static::saved(function (HotelRent $rent) {
                if ($rent->wasRecentlyCreated || $rent->wasChanged(['customer', 'data_persons', 'customer_id'])) {
                    \Modules\Hotel\Services\HotelGuestRegistry::sync($rent);
                }
            });
        }
        protected $table = 'hotel_rents';

        protected $fillable = [
            'customer_id',
            'customer',
            'notes',
            'license_plate',
            'travel_reason',
            'reservation_origin',
            'company_invoice',
            'adults',
            'children',
            'towels',
            'hotel_room_id',
            'hotel_rate_id',
            'duration',
            'quantity_persons',
            'data_persons',
            'payment_status',
            'output_date',
            'output_time',
            'input_date',
            'input_time',
            'rental_date_time',
            'rental_price',
            'rental_period_type',
            'is_reserve',
            'arrears',
            'status',
            'establishment_id',
            'points_earned',
            'points_redeemed',
            'points_discount',
        ];

        protected $casts = [
            'customer_id' => 'int',
            'towels' => 'int',
            'hotel_room_id' => 'int',
            'duration' => 'int',
            'quantity_persons' => 'int',
            'arrears' => 'int',
            'is_reserve' => 'boolean',
            'rental_date_time' => 'datetime',
            'rental_price' => 'decimal:2',
            'company_invoice' => 'array',
        ];

        public function getCustomerAttribute($value)
        {
            return (is_null($value)) ? null : (object)json_decode($value);
        }

        /** Placa siempre en mayúsculas (Junior 31/12), aunque el sistema tenga activadas las minúsculas. */
        public function setLicensePlateAttribute($value)
        {
            $value = is_string($value) ? trim($value) : $value;
            $this->attributes['license_plate'] = ($value === '' || $value === null) ? null : mb_strtoupper((string) $value);
        }

        public function setCustomerAttribute($value)
        {
            $this->attributes['customer'] = (is_null($value)) ? null : json_encode($value);
        }

        public function getDataPersonsAttribute($value)
        {
            return (is_null($value)) ? null : (object)json_decode($value);
        }

        public function setDataPersonsAttribute($value)
        {
            $this->attributes['data_persons'] = (is_null($value)) ? null : json_encode($value);
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
         */
        public function room()
        {
            return $this->belongsTo(HotelRoom::class, 'hotel_room_id');
        }

        public function rate()
        {
            return $this->belongsTo(HotelRate::class, 'hotel_rate_id');
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function items()
        {
            return $this->hasMany(HotelRentItem::class, 'hotel_rent_id');
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function products()
        {
            return $this->hasMany(HotelRentItem::class, 'hotel_rent_id')->where('type','PRO');
        }

        public function establishment()
        {
            return $this->belongsTo(Establishment::class)->select('id', 'description');
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
         */
        public function customer()
        {
            return $this->belongsTo(Person::class, 'customer_id');
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function orders()
        {
            return $this->hasMany(HotelRentOrder::class, 'hotel_rent_id');
        }
        
        /**
         * @param Builder $query
         * @param null    $date_start
         * @param null    $date_end
         *
         * @return Builder
         */
        public function scopeSearchByDate(Builder $query, $date_start, $date_end)
        {

            if ($date_start) {
                $query->where('input_date', '>=', $date_start);
            }
            if ($date_end) {
                $query->where('output_date', '<=', $date_end);
            }

            return $query;
        }

        public function searchPersonDetails($value)
        {
            $id ='';

            if ($value->customer->id) {
                $id = $value->customer->id;
                $data=Person::with('identity_document_type', 'country')
                ->orderBy('id', 'DESC');
                return $data = $data->where('id',$id)->get();
            }
        }

        public function searchPersonNationality($value)
        {
            $id ='';

            if ($value->customer->id) {
                $id = $value->customer->id;
                $data=Person::with('nationality')
                ->orderBy('id', 'DESC');
                return $data = $data->where('id',$id)->get();
            }
        }

        public function searchRateRoom($value)
        {
            $id ='';
            $room_id='';
            if ($value->rate) {
                if ($value->rate->id) {
                    $id = $value->rate->id;
                    $room_id=$value->hotel_room_id;
                    return $data = HotelRoomRate::where('hotel_rate_id',$id)->where('hotel_room_id',$room_id)->get();
                }
                
            }
        }
        
        
        /**
         * Retorna moneda nacional por defecto
         *
         * @TODO considerar registro de moneda al rentar habitacion
         *
         * @return string
         */
        public function getDefaultCurrency()
        {
            return self::NATIONAL_CURRENCY_ID;
        }

        /**
         * Busca un alquiler/reserva activo que se solape con el rango
         * [newStart, newEnd) para la misma habitación.
         *
         * Verifica con precisión de fecha+hora (no solo fecha). Devuelve el
         * registro en conflicto o null si la franja está libre.
         *
         * @param  int          $roomId
         * @param  Carbon       $newStart  Inicio del nuevo rango (input_date + input_time)
         * @param  Carbon       $newEnd    Fin del nuevo rango (output_date + output_time)
         * @param  int|null     $excludeId Excluir un id (útil al editar)
         * @return HotelRent|null
         */
        public static function findOverlappingRent($roomId, Carbon $newStart, Carbon $newEnd, $excludeId = null)
        {
            $candidates = self::where('hotel_room_id', $roomId)
                ->where('status', '!=', 'FINALIZADO')
                ->where('input_date',  '<=', $newEnd->format('Y-m-d'))
                ->where('output_date', '>=', $newStart->format('Y-m-d'))
                ->when($excludeId, function ($q) use ($excludeId) {
                    return $q->where('id', '!=', $excludeId);
                })
                ->get();

            foreach ($candidates as $r) {
                $inTime  = $r->input_time  ?: '14:00';
                $outTime = $r->output_time ?: '12:00';
                $existingStart = Carbon::parse("{$r->input_date} {$inTime}");
                $existingEnd   = Carbon::parse("{$r->output_date} {$outTime}");
                if ($newStart->lt($existingEnd) && $newEnd->gt($existingStart)) {
                    return $r;
                }
            }
            return null;
        }

    }
