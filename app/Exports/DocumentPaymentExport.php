<?php

namespace App\Exports;

use Illuminate\Contracts\View\View;
use App\Exports\Concerns\HighlightsVoidedDocumentNumber;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;

class DocumentPaymentExport implements  FromView, ShouldAutoSize, WithEvents
{
    use Exportable, HighlightsVoidedDocumentNumber;

    public function records($records) {
        $this->records = $records;

        return $this;
    }

    public function view(): View {
        return view('tenant.document_payments.report', [
            'records'=> $this->records
        ]);
    }
}
