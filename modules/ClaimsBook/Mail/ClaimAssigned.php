<?php

// Modules/ClaimsBook/Mail/ClaimAssigned.php

namespace Modules\ClaimsBook\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Mailable para notificar al usuario asignado cuando se registra un nuevo reclamo.
 * Recibe un array $data con las claves: user_name, claim, status.
 */
class ClaimAssigned extends Mailable
{
    use Queueable, SerializesModels;

    public array $data;

    public function __construct(array $data)
    {
        $this->data = $data;
    }

    /**
     * Construye el mensaje: asunto, remitente y vista blade.
     */
    public function build(): static
    {
        $claimCode = $this->data['claim']['code'] ?? '';
        $isQueja   = ($this->data['claim']['claim_type'] ?? null) === 'queja';
        $claimType = $isQueja ? 'Queja' : 'Reclamo';

        switch ($this->data['reminder'] ?? null) {
            case 'overdue':
                $subject = "{$claimType} " . ($isQueja ? 'vencida' : 'vencido') . " sin respuesta: {$claimCode}";
                break;
            case 'due_soon':
                $subject = "{$claimType} por vencer: {$claimCode}";
                break;
            default:
                $subject = ($isQueja ? 'Nueva queja asignada' : 'Nuevo reclamo asignado') . ": {$claimCode}";
        }

        return $this->subject($subject)
                    ->from(config('mail.username'))
                    ->view('claimsbook::emails.claim_assigned');
    }
}
