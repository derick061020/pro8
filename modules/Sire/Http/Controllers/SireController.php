<?php

namespace Modules\Sire\Http\Controllers;

use Illuminate\Contracts\Support\Renderable;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Sire\Helpers\SireService;

class SireController extends Controller
{
    /*
     * route get sire/sale
     * route get sire/purchase
     * view index
     */
    public function index()
    {
        return view('sire::index');
    }

    /*
     * route get sire/{type}/tables
     */
    public function tables($type)
    {
        $sire = $this->service($type);
        $periods = $sire->getPeriods($type);
        return $periods;
    }

    /*
     * route get sire/{type}/{period}/ticket
     */
    public function getTicket($type, $period)
    {
        $sire = $this->service($type);
        return $sire->getTicket($type, $period);
    }

    /*
     * route get sire/{type}/query
     */
    public function queryTicket(Request $request, $type)
    {
        $sire = $this->service($type);
        $response = $sire->queryTicket($request->page,$request->period,$request->ticket, $type);
        return $response;
    }

    public function accept($type, $period)
    {
        abort_unless($type === SireService::TYPE_SALE, 404);
        $sire = $this->service($type);
        $response = $sire->sendAccept($period);
        return $response;
    }

    private function service($type): SireService
    {
        abort_unless(in_array($type, SireService::TYPES, true), 404);

        return app(SireService::class);
    }
}
