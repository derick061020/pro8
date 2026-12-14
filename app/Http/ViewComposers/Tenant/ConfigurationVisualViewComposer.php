<?php

namespace App\Http\ViewComposers\Tenant;

use App\Http\Resources\Tenant\ConfigurationResource;
use App\Models\Tenant\Configuration;
use App\Support\RequestMemo;

class ConfigurationVisualViewComposer
{
    public function compose($view)
    {
        // Se compone en varias vistas del layout por request: se calcula una vez.
        $view->visual = RequestMemo::remember('vc_visual', fn () => $this->visual());
    }

    private function visual()
    {
        $configuration = Configuration::first();
        if(is_null($configuration->visual)) {
            $defaults = [
                'bg' => 'light',
                'header' => 'light',
                'sidebars' => 'light',
            ];
            $configuration->visual = $defaults;
            $configuration->save();
        }
        $configuration = Configuration::first();
        $record = new ConfigurationResource($configuration);
        return $record->visual;
    }
}
