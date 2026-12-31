<?php

namespace App\Jobs;

use App\Models\Certificate;
use App\Services\AksesMaster;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ReportCompletionToSso implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    public function __construct(public Certificate $certificate) {}

    /** @return list<int> */
    public function backoff(): array
    {
        return [60, 300, 1800, 7200];
    }

    public function handle(AksesMaster $sso): void
    {
        if (! $sso->canReport()) {
            return;
        }

        $sso->sendEvent([
            'type' => 'custom.kelas_selesai',
            'email' => $this->certificate->user->email,
            'external_id' => (string) $this->certificate->user_id,
            'occurred_at' => $this->certificate->issued_at->toIso8601String(),
            'properties' => ['kursus' => $this->certificate->course_title, 'sertifikat' => $this->certificate->code],
        ]);
    }
}
