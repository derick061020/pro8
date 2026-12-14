<?php

namespace Tests\Unit;

use App\Helpers\LoginImageUpload;
use Tests\TestCase;

class LoginImageUploadTest extends TestCase
{
    public function test_it_accepts_the_bundled_login_svg_without_rasterizing_it(): void
    {
        LoginImageUpload::validate('login.svg', public_path('images/login-v2.svg'));
        $this->addToAssertionCount(1);
    }

    public function test_it_accepts_png_images(): void
    {
        $image = imagecreatetruecolor(2, 2);
        ob_start();
        imagepng($image);
        $bytes = ob_get_clean();
        imagedestroy($image);

        $this->validateBytes('logo.png', $bytes);
        $this->addToAssertionCount(1);
    }

    public function test_it_accepts_internal_gradient_and_symbol_references(): void
    {
        $this->validateBytes('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"/><path id="p" d="M0 0h10v10z"/></defs><use href="#p" fill="url(\'#g\')"/></svg>');
        $this->addToAssertionCount(1);
    }

    public function test_it_accepts_css_animation_with_an_embedded_woff2_font(): void
    {
        $font = base64_encode('wOF2'.str_repeat("\0", 44));
        $this->validateBytes('animated.svg', '<svg xmlns="http://www.w3.org/2000/svg"><style>@font-face{font-family:Brand;src:url(data:font/woff2;base64,'.$font.')}@keyframes float{to{transform:translateY(10px)}}rect{animation:float 1s infinite}</style><rect width="10" height="10"/></svg>');
        $this->addToAssertionCount(1);
    }

    /** @dataProvider invalidImages */
    public function test_it_rejects_invalid_or_active_images(string $filename, string $bytes): void
    {
        $this->expectException(\Exception::class);
        $this->validateBytes($filename, $bytes);
    }

    public static function invalidImages(): array
    {
        return [
            'malformed SVG' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><path></svg>'],
            'script' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'],
            'event handler' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'],
            'external reference' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><use href="https://example.com/image.svg#p"/></svg>'],
            'external style resource' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><rect fill="url(https://example.com/image)"/></svg>'],
            'fake embedded font' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><style>@font-face{src:url(data:font/woff2;base64,YWJj)}</style></svg>'],
            'external font' => ['image.svg', '<svg xmlns="http://www.w3.org/2000/svg"><style>@font-face{src:url(https://example.com/font.woff2)}</style></svg>'],
            'entities' => ['image.svg', '<!DOCTYPE svg [<!ENTITY test "test">]><svg xmlns="http://www.w3.org/2000/svg">&test;</svg>'],
            'renamed text' => ['image.svg', 'This is not an image.'],
            'corrupt PNG' => ['image.png', "\x89PNG\r\n\x1a\n"],
        ];
    }

    private function validateBytes(string $filename, string $bytes): void
    {
        $path = tempnam(sys_get_temp_dir(), 'login-image-test-');
        try {
            file_put_contents($path, $bytes);
            LoginImageUpload::validate($filename, $path);
        } finally {
            unlink($path);
        }
    }
}
