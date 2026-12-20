<?php

namespace Modules\Hotel\Services\GuestBot;

use Modules\WhatsAppBot\Services\Tools\ToolInterface;

/** Herramienta del asistente definida con un closure (mismo contrato que las del WhatsAppBot). */
class CallbackTool implements ToolInterface
{
    private $name;
    private $description;
    private $parameters;
    private $callback;

    public function __construct(string $name, string $description, array $properties, array $required, callable $callback)
    {
        $this->name = $name;
        $this->description = $description;
        $this->parameters = [
            'type'       => 'object',
            'properties' => $properties ?: new \stdClass(),
            'required'   => $required,
        ];
        $this->callback = $callback;
    }

    public function name(): string
    {
        return $this->name;
    }

    public function definition(): array
    {
        return [
            'type'     => 'function',
            'function' => [
                'name'        => $this->name,
                'description' => $this->description,
                'parameters'  => $this->parameters,
            ],
        ];
    }

    public function execute(array $arguments): array
    {
        return (array) call_user_func($this->callback, $arguments);
    }
}
