<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class SetAdminPasswordCommand extends Command
{
    protected $signature = 'radiant:set-admin-password {email? : Admin email address} {--password= : New password (12+ characters)}';

    protected $description = 'Update an admin user password (equivalent to prisma/set-admin-password.ts)';

    public function handle(): int
    {
        $email = $this->argument('email') ?: env('ADMIN_EMAIL', env('ADMIN_DEFAULT_EMAIL'));
        $password = $this->option('password') ?: env('NEW_ADMIN_PASSWORD');

        if (! $email) {
            $this->error('Provide an email argument or set ADMIN_DEFAULT_EMAIL.');

            return self::FAILURE;
        }

        if (! $password || strlen((string) $password) < 12) {
            $password = $this->secret('Enter new admin password (minimum 12 characters)');
        }

        if (! $password || strlen((string) $password) < 12) {
            $this->error('Password must be at least 12 characters.');

            return self::FAILURE;
        }

        $user = User::where('email', strtolower((string) $email))->first();

        if (! $user) {
            $this->error("No admin user found with email {$email}.");

            return self::FAILURE;
        }

        $user->update(['password' => Hash::make((string) $password)]);
        $this->info("Password updated for {$user->email}.");

        return self::SUCCESS;
    }
}
