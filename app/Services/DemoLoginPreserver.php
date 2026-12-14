<?php

namespace App\Services;

use PDO;
use Throwable;
use Illuminate\Support\Facades\Log;

class DemoLoginPreserver
{
    /**
     * Correo y contraseña de quien entra a la cuenta (administrador y vendedores)
     * antes de que la restauración reemplace la base.
     *
     * @return array<int, array<string, mixed>>
     */
    public function capture($host, $username, $password, $database)
    {
        $pdo = $this->pdo($host, $username, $password, $database);
        $columns = $this->columns($pdo);

        if (!in_array('email', $columns, true) || !in_array('password', $columns, true)) {
            return [];
        }

        $select = ['id', 'email', 'password'];
        foreach (['name', 'type', 'api_token'] as $column) {
            if (in_array($column, $columns, true)) {
                $select[] = $column;
            }
        }

        $sql = 'SELECT `' . implode('`, `', $select) . '` FROM `users`';
        if (in_array('type', $columns, true)) {
            $sql .= " WHERE `type` IN ('admin', 'seller')";
        }

        return $pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Vuelve a dejar el correo y la contraseña de esos usuarios sobre la base ya restaurada.
     *
     * @param  array<int, array<string, mixed>>  $users
     */
    public function restore($host, $username, $password, $database, array $users)
    {
        if ($users === []) {
            return;
        }

        $pdo = $this->pdo($host, $username, $password, $database);
        $columns = $this->columns($pdo);
        $inserted = false;

        foreach ($users as $user) {
            if (empty($user['id']) || empty($user['email'])) {
                continue;
            }

            try {
                $this->keep($pdo, $columns, $user);
                $inserted = true;
            } catch (Throwable $e) {
                Log::error('No se conservó el acceso ' . $user['email'] . ' al restaurar la demo: ' . $e->getMessage());
            }
        }

        if ($inserted) {
            $max = (int) $pdo->query('SELECT MAX(`id`) FROM `users`')->fetchColumn();
            if ($max > 0) {
                $pdo->exec('ALTER TABLE `users` AUTO_INCREMENT = ' . ($max + 1));
            }
        }
    }

    private function keep(PDO $pdo, array $columns, array $user)
    {
        $id = (int) $user['id'];

        $this->freeEmail($pdo, $user['email'], $id);
        if (!empty($user['api_token']) && in_array('api_token', $columns, true)) {
            $pdo->prepare('UPDATE `users` SET `api_token` = NULL WHERE `api_token` = ? AND `id` <> ?')
                ->execute([$user['api_token'], $id]);
        }

        $exists = $pdo->prepare('SELECT `id` FROM `users` WHERE `id` = ?');
        $exists->execute([$id]);

        if ($exists->fetch()) {
            $sets = ['`email` = ?', '`password` = ?'];
            $params = [$user['email'], $user['password']];

            if (array_key_exists('api_token', $user) && in_array('api_token', $columns, true)) {
                $sets[] = '`api_token` = ?';
                $params[] = $user['api_token'];
            }

            $params[] = $id;
            $pdo->prepare('UPDATE `users` SET ' . implode(', ', $sets) . ' WHERE `id` = ?')->execute($params);
            return;
        }

        $data = [
            'id' => $id,
            'name' => $user['name'] ?? 'Usuario',
            'email' => $user['email'],
            'password' => $user['password'],
        ];

        if (in_array('type', $columns, true)) {
            $data['type'] = $user['type'] ?? 'seller';
        }
        if (in_array('api_token', $columns, true) && !empty($user['api_token'])) {
            $data['api_token'] = $user['api_token'];
        }
        if (in_array('created_at', $columns, true)) {
            $data['created_at'] = date('Y-m-d H:i:s');
        }
        if (in_array('updated_at', $columns, true)) {
            $data['updated_at'] = date('Y-m-d H:i:s');
        }

        $fields = array_keys($data);
        $pdo->prepare(
            'INSERT INTO `users` (`' . implode('`, `', $fields) . '`) VALUES (' . implode(', ', array_fill(0, count($fields), '?')) . ')'
        )->execute(array_values($data));
    }

    private function freeEmail(PDO $pdo, $email, $keepId)
    {
        $placeholder = 'restaurado-' . $keepId . '-' . bin2hex(random_bytes(4)) . '@demo.local';
        $pdo->prepare('UPDATE `users` SET `email` = ? WHERE `email` = ? AND `id` <> ?')
            ->execute([$placeholder, $email, $keepId]);
    }

    private function columns(PDO $pdo)
    {
        return $pdo->query('SHOW COLUMNS FROM `users`')->fetchAll(PDO::FETCH_COLUMN);
    }

    private function pdo($host, $username, $password, $database)
    {
        return new PDO(
            "mysql:host={$host};dbname={$database};charset=utf8mb4",
            $username,
            (string) $password,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
    }
}
