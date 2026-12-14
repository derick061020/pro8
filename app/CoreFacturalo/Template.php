<?php

namespace App\CoreFacturalo;

use App\CoreFacturalo\Helpers\Template\TemplateHelper;
use App\Models\Tenant\Establishment;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class Template
{
    public function pdf($base_template, $template, $company, $document, $format_pdf, $configuration = null )
    {
        if($template === 'credit' || $template === 'debit') {
            $template = 'note';
        }
        if($document->document_type_id === '31') {
            $template = 'dispatch_carrier';
        }

        $path_template =  $this->validate_template($base_template, $template, $format_pdf);
        // Log::info($document);
        return $this->render($path_template, $company, $document, $configuration, true);
    }

    public function preprintedpdf($base_template, $template, $company, $format_pdf)
    {
        if($template === 'credit' || $template === 'debit') {
            $template = 'note';
        }

        $path_template =  $this->validate_preprinted_template($base_template, $template, $format_pdf);

        return self::preprintedrender($path_template, $company);
    }

    public function xml($template, $company, $document)
    {
        return $this->render('xml.'.$template, $company, $document, null);
    }

    private function render($view, $company, $document, $configuration = null, $syncEstablishmentLogo = false)
    {
        $restore = $syncEstablishmentLogo
            ? $this->overrideEstablishmentLogoForPdf($document)
            : static function () {};

        try {
            view()->addLocation(__DIR__.'/Templates');

            return view($view, compact('company', 'document', 'configuration'))->render();
        } finally {
            $restore();
        }
    }

    /**
     * El PDF lee documents.establishment (JSON congelado). Si la sucursal
     * ya no tiene logo, o el archivo ya no existe, se quita solo en memoria
     * para que las plantillas usen el de empresa. No se guarda el documento.
     */
    private function overrideEstablishmentLogoForPdf($document): callable
    {
        $noop = static function () {};

        if (!$document instanceof Model) {
            return $noop;
        }

        $attributes = $document->getAttributes();
        if (!array_key_exists('establishment', $attributes) || empty($attributes['establishment'])) {
            return $noop;
        }

        $encoded = $attributes['establishment'];
        $raw = is_string($encoded) ? json_decode($encoded, true) : (is_array($encoded) ? $encoded : null);
        if (!is_array($raw)) {
            return $noop;
        }

        $hasLive = false;
        $liveLogo = null;
        if (!empty($document->establishment_id)) {
            $liveLogo = Establishment::where('id', $document->establishment_id)->value('logo');
            $hasLive = true;
        }

        $snapshot = isset($raw['logo']) && $raw['logo'] !== '' && $raw['logo'] !== null
            ? (string) $raw['logo']
            : null;
        $resolved = TemplateHelper::establishmentLogoForPdf($snapshot, $hasLive, $liveLogo);

        if ($snapshot === $resolved) {
            return $noop;
        }

        $raw['logo'] = $resolved;
        $attributes['establishment'] = json_encode($raw);
        $document->setRawAttributes($attributes, false);

        return static function () use ($document, $encoded) {
            $attrs = $document->getAttributes();
            $attrs['establishment'] = $encoded;
            $document->setRawAttributes($attrs, false);
        };
    }

    private function preprintedrender($view, $company)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view($view, compact('company'))->render();
    }

    public function pdfFooter($base_template, $document = null)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer', compact('document'))->render();
    }

    public function pdfHeader($base_template, $company, $document = null)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.header', compact('company', 'document'))->render();
    }

    public function validate_template($base_template, $template, $format_pdf)
    {
        $path_app_template = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates');
        $path_template_default = 'pdf'.DIRECTORY_SEPARATOR.'default'.DIRECTORY_SEPARATOR.$template.'_'.$format_pdf;
        $path_template = 'pdf'.DIRECTORY_SEPARATOR.$base_template.DIRECTORY_SEPARATOR.$template.'_'.$format_pdf;



        if(file_exists($path_app_template.DIRECTORY_SEPARATOR.$path_template.'.blade.php')) {
            return str_replace(DIRECTORY_SEPARATOR, '.', $path_template);
        }

        return str_replace(DIRECTORY_SEPARATOR, '.', $path_template_default);
    }

    public function validate_preprinted_template($base_template, $template, $format_pdf)
    {
        $path_app_template = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates');
        $path_template_default = 'preprinted_pdf'.DIRECTORY_SEPARATOR.'default'.DIRECTORY_SEPARATOR.$template.'_'.$format_pdf;
        $path_template = 'preprinted_pdf'.DIRECTORY_SEPARATOR.$base_template.DIRECTORY_SEPARATOR.$template.'_'.$format_pdf;



        if(file_exists($path_app_template.DIRECTORY_SEPARATOR.$path_template.'.blade.php')) {
            return str_replace(DIRECTORY_SEPARATOR, '.', $path_template);
        }

        return str_replace(DIRECTORY_SEPARATOR, '.', $path_template_default);
    }


    public function pdfFooterTermCondition($base_template, $document)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer_term_condition', compact('document'))->render();
    }


    public function pdfFooterLegend($base_template, $document)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer_legend', compact('document'))->render();
    }

    public function pdfFooterBlank($base_template, $document)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer_blank', compact('document'))->render();
    }

    public function pdfFooterDispatch($base_template, $document)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer_dispatch', compact('document'))->render();
    }


    /**
     *
     * Renderizar pdf por nombre sin considerar formato
     *
     * @param  string $base_template
     * @param  string $template
     * @param  mixed $company
     * @param  mixed $document
     * @return mixed
     */
    public function pdfWithoutFormat($base_template, $template, $company, $document)
    {
        $path_template =  $this->validateTemplateWithoutFormat($base_template, $template);
        return $this->render($path_template, $company, $document, null, true);
    }


    /**
     *
     * Validar si existe el template
     *
     * @param  string $base_template
     * @param  string $template
     * @return string
     */
    public function validateTemplateWithoutFormat($base_template, $template)
    {
        $path_app_template = app_path('CoreFacturalo'.DIRECTORY_SEPARATOR.'Templates');
        $path_template_default = 'pdf'.DIRECTORY_SEPARATOR.'default'.DIRECTORY_SEPARATOR.$template;
        $path_template = 'pdf'.DIRECTORY_SEPARATOR.$base_template.DIRECTORY_SEPARATOR.$template;

        if(file_exists($path_app_template.DIRECTORY_SEPARATOR.$path_template.'.blade.php')) return str_replace(DIRECTORY_SEPARATOR, '.', $path_template);

        return str_replace(DIRECTORY_SEPARATOR, '.', $path_template_default);
    }


    /**
     * Imagenes en footer pdf
     *
     * Disponible para cotizacion a4, en template default/default3
     *
     * @param  string $base_template
     * @return string
     */
    public function pdfFooterImages($base_template, $images)
    {
        view()->addLocation(__DIR__.'/Templates');

        return view('pdf.'.$base_template.'.partials.footer_images', compact('images'))->render();
    }

}
