<?php

namespace Tests\Unit;

use App\Http\Requests\System\UpdateFaviconRequest;
use Tests\TestCase;

class UpdateFaviconRequestTest extends TestCase
{
    public function test_it_accepts_only_supported_favicon_formats(): void
    {
        $rules = (new UpdateFaviconRequest())->rules()['favicon'];

        $this->assertContains('mimes:ico,png,jpg,jpeg,svg', $rules);
        $this->assertContains('max:1024', $rules);
    }
}
