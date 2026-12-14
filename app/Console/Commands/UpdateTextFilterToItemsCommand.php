<?php

namespace App\Console\Commands;

use App\Models\Tenant\Item;
use Illuminate\Console\Command;
use Modules\Item\Services\ItemTextFilterService;

class UpdateTextFilterToItemsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * Corre sobre el tenant actual; para todos: php artisan tenancy:run update:text_filter_to_items
     *
     * @var string
     */
    protected $signature = 'update:text_filter_to_items';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Regenera items.text_filter (búsqueda por palabras clave)';

    /**
     * Create a new command instance.
     *
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * Antes re-guardaba cada item (disparando todos sus eventos); ahora solo escribe text_filter
     *
     * @return mixed
     */
    public function handle()
    {
        $this->info('Hora de inicio: ' . date('Y-m-d H:i:s'));
        $this->info('Inicializando Proceso');

        $updated = ItemTextFilterService::refresh(Item::query());

        $this->info("Items actualizados: {$updated}");
        $this->info('Finalizando Proceso');
        $this->info('Hora de término: ' . date('Y-m-d H:i:s'));
    }
}
