<?php

namespace App\Services\Tenant;

/**
 * Credenciales SUNAT unificadas de la empresa: usuario secundario SOL
 * (RUC + usuario), clave SOL y la aplicación API (Client ID / Client Secret).
 *
 * Las mismas credenciales sirven para el envío de comprobantes a SUNAT, las
 * guías electrónicas (API GRE) y SIRE. Antes se configuraban en tres lugares
 * distintos; este resolvedor decide cuál es el valor vigente sin borrar las
 * columnas históricas, para que ningún flujo existente se rompa.
 *
 * Usuario y clave SOL, en orden de prioridad (siempre en pareja):
 *  1. soap_username / soap_password, si la empresa factura a SUNAT en
 *     producción sin PSE: es lo que usa el envío diario y lo que puede
 *     editar el panel de sistema.
 *  2. sunat_sol_username / sunat_sol_password (configuración unificada).
 *  3. soap_sunat_username / soap_sunat_password (antes: guías electrónicas).
 *  4. sire_username / sire_password (antes: SIRE).
 *
 * Client ID / Client Secret, en orden de prioridad (siempre en pareja):
 *  1. sunat_client_id / sunat_client_secret (configuración unificada).
 *  2. api_sunat_id / api_sunat_secret (antes: guías electrónicas).
 *  3. sire_client_id / sire_client_secret (antes: SIRE).
 *
 * No depende de que existan las columnas nuevas: si la migración aún no se
 * ejecutó en el tenant, simplemente cae a las columnas históricas.
 */
final class SunatCredentials
{
    public const SEND_SUNAT = '01';
    public const SEND_OSE = '02';
    public const SEND_OSE_SENDFACT = '04';

    public const TYPE_DEMO = '01';
    public const TYPE_PRODUCTION = '02';

    /** @var string|null */
    private $username;

    /** @var string|null */
    private $password;

    /** @var string|null */
    private $client_id;

    /** @var string|null */
    private $client_secret;

    public function __construct(?string $username, ?string $password, ?string $client_id, ?string $client_secret)
    {
        $this->username = $username;
        $this->password = $password;
        $this->client_id = $client_id;
        $this->client_secret = $client_secret;
    }

    /**
     * @param object $company modelo o fila de la tabla companies
     */
    public static function fromCompany($company): self
    {
        $sol = self::firstPair([
            self::billsDirectlyToSunat($company)
                ? [$company->soap_username ?? null, $company->soap_password ?? null]
                : [null, null],
            [$company->sunat_sol_username ?? null, $company->sunat_sol_password ?? null],
            [$company->soap_sunat_username ?? null, $company->soap_sunat_password ?? null],
            [$company->sire_username ?? null, $company->sire_password ?? null],
        ]);

        $api = self::firstPair([
            [$company->sunat_client_id ?? null, $company->sunat_client_secret ?? null],
            [$company->api_sunat_id ?? null, $company->api_sunat_secret ?? null],
            [$company->sire_client_id ?? null, $company->sire_client_secret ?? null],
        ]);

        return new self($sol[0], $sol[1], $api[0], $api[1]);
    }

    /** Representación para formularios; nunca devuelve el valor completo. */
    public static function masked(?string $value): ?string
    {
        if (is_null($value) || $value === '') {
            return null;
        }

        // En valores cortos no exponemos fragmentos que permitan reconstruirlos.
        if (mb_strlen($value) <= 10) {
            return '••••••••';
        }

        return mb_substr($value, 0, 4) . '••••••••' . mb_substr($value, -3);
    }

    /**
     * La empresa envía sus comprobantes directo a SUNAT (no OSE ni PSE) en producción.
     */
    public static function billsDirectlyToSunat($company): bool
    {
        return (string) ($company->soap_send_id ?? '') === self::SEND_SUNAT
            && (string) ($company->soap_type_id ?? '') === self::TYPE_PRODUCTION
            && !self::usesPse($company);
    }

    public static function usesPse($company): bool
    {
        return (bool) ($company->send_document_to_pse ?? false);
    }

    public static function usesOse($company): bool
    {
        return in_array((string) ($company->soap_send_id ?? ''), [self::SEND_OSE, self::SEND_OSE_SENDFACT], true);
    }

    public function username(): ?string
    {
        return $this->username;
    }

    /**
     * Usuario SOL sin el RUC inicial (algunos servicios lo piden por separado).
     */
    public function usernameWithoutRuc(): ?string
    {
        if (is_null($this->username) || strlen($this->username) <= 11) {
            return null;
        }

        return substr($this->username, 11);
    }

    public function password(): ?string
    {
        return $this->password;
    }

    public function clientId(): ?string
    {
        return $this->client_id;
    }

    public function clientSecret(): ?string
    {
        return $this->client_secret;
    }

    public function hasSol(): bool
    {
        return !empty($this->username) && !empty($this->password);
    }

    public function hasApi(): bool
    {
        return !empty($this->client_id) && !empty($this->client_secret);
    }

    /**
     * @param array<int, array{0: mixed, 1: mixed}> $pairs
     * @return array{0: string|null, 1: string|null}
     */
    private static function firstPair(array $pairs): array
    {
        foreach ($pairs as $pair) {
            $key = self::clean($pair[0]);

            if (!is_null($key)) {
                return [$key, self::clean($pair[1])];
            }
        }

        return [null, null];
    }

    private static function clean($value): ?string
    {
        if (is_null($value)) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }
}
