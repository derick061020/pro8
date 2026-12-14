<?php

namespace App\CoreFacturalo\Helpers\Storage;

use Illuminate\Support\Facades\Storage;
use ZipArchive;

trait StorageDocument
{
    protected $_folder;
    protected $_filename;
    protected $_uploaded = [];

    public function uploadStorage($filename, $file_content, $file_type, $root = null)
    {
        $this->setData($filename, $file_type, $root);
        if($file_type == 'cdr_b64') {
            $cdr_xml = base64_decode($file_content);
            Storage::disk('tenant')->makeDirectory($this->_folder);

            $zip = new ZipArchive();
            if($zip->open(Storage::disk('tenant')->path($this->_folder.DIRECTORY_SEPARATOR.$this->_filename), ZipArchive::CREATE) === true){
                $zip->addFromString($filename.'.xml', $cdr_xml);
                $zip->close();
            }
            return;
        }
        Storage::disk('tenant')->put($this->_folder.DIRECTORY_SEPARATOR.$this->_filename, $file_content);
        $this->_uploaded[$this->_folder] = [$this->_filename, $file_content];
    }

    public function downloadStorage($filename, $file_type, $root = null)
    {
        $this->setData($filename, $file_type, $root);
        return StoragePermission::download('tenant', $this->_folder.DIRECTORY_SEPARATOR.$this->_filename);
    }

    public function getStorage($filename, $file_type, $root = null)
    {
        $this->setData($filename, $file_type, $root);
        return StoragePermission::get('tenant', $this->_folder.DIRECTORY_SEPARATOR.$this->_filename);
    }

    public function getGeneratedPdf($filename, $file_type, $root = null)
    {
        return $this->uploadedContent($filename, $file_type, $root) ?? $this->getStorage($filename, $file_type, $root);
    }

    public function downloadGeneratedPdf($filename, $file_type, $root = null)
    {
        $content = $this->uploadedContent($filename, $file_type, $root);

        if ($content === null) {
            return $this->downloadStorage($filename, $file_type, $root);
        }

        return response()->streamDownload(function () use ($content) {
            echo $content;
        }, $this->_filename, ['Content-Type' => 'application/pdf']);
    }

    private function uploadedContent($filename, $file_type, $root)
    {
        $this->setData($filename, $file_type, $root);
        $uploaded = $this->_uploaded[$this->_folder] ?? null;

        return ($uploaded && $uploaded[0] === $this->_filename) ? $uploaded[1] : null;
    }

    private function setData($filename, $file_type, $root)
    {
        $extension = 'xml';
        switch ($file_type) {
            case 'unsigned':
                break;
            case 'signed':
                break;
            case 'pdf':
                $extension = 'pdf';
                break;
            case 'quotation':
                $extension = 'pdf';
                break;
            case 'sale_note':
                $extension = 'pdf';
                break;
            case 'cdr':
                $filename = 'R-'.$filename;
                $extension = 'zip';
                break;
            case 'cdr_xml':
                $filename = 'R-'.$filename;
                $extension = 'xml';
                $file_type = 'cdr';
                break;
            case 'cdr_b64':
                $filename = 'R-'.$filename;
                $extension = 'zip';
                $file_type = 'cdr'; // folder
                break;
            case 'purchase_quotation':
                $extension = 'pdf';
                break;
            case 'purchase_order_attached':
                $extension = '';
                break;
            case 'purchase_order':
                $extension = 'pdf';
                break;
            case 'order_note':
                $extension = 'pdf';
                break;
            case 'sale_opportunity':
                $extension = 'pdf';
                break;
            case 'contract':
                $extension = 'pdf';
                break;
            case 'order_form':
                $extension = 'pdf';
                break;
            case 'purchase':
                $extension = 'pdf';
                break;
            case 'devolution':
                $extension = 'pdf';
                break;
            case 'report_inventory_pdf':
                $extension = 'pdf';
                break;
            case 'download_tray_pdf':
                $extension = 'pdf';
                break;
            case 'download_tray_zip':
                $extension = 'zip';
                break;
            case 'download_tray_xlsx':
                $extension = 'xlsx';
                break;
            case 'income':
                $extension = 'pdf';
                break;
            case 'expense':
                $extension = 'pdf';
                break;
            case 'unpaid':
                $extension = 'pdf';
                break;
        }

        $this->_filename = $filename.'.'.$extension;
        $this->_folder = ($root)?$root.DIRECTORY_SEPARATOR.$file_type:$file_type;
    }


    /**
     *
     * Validar si existe archivo
     *
     * @param  string $filename
     * @param  string $file_type
     * @param  string $root
     * @return bool
     */
    public function existFileInStorage($filename, $file_type, $root = null)
    {
        $this->setData($filename, $file_type, $root);
        return Storage::disk('tenant')->exists($this->_folder.DIRECTORY_SEPARATOR.$this->_filename);
    }

}
