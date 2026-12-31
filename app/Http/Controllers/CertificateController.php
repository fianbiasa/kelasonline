<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Support\QrCode;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class CertificateController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        return Inertia::render('certificates/index', [
            'certificates' => $request->user()->certificates()->latest('issued_at')->get()->map($this->present(...)),
        ]);
    }

    /**
     * Halaman publik untuk memeriksa keaslian, dibuka dari QR di sertifikat.
     */
    public function verify(Request $request, Certificate $certificate): InertiaResponse
    {
        return Inertia::render('certificates/verify', [
            'certificate' => $this->present($certificate),
            'canDownload' => $request->user()?->id === $certificate->user_id,
        ]);
    }

    public function download(Request $request, Certificate $certificate): Response
    {
        abort_unless($certificate->user_id === $request->user()->id, 404);

        return Pdf::loadView('certificates.pdf', [
            'certificate' => $certificate,
            'qr' => QrCode::dataUri(route('certificates.verify', $certificate)),
        ])->setPaper('a4', 'landscape')->download("sertifikat-{$certificate->code}.pdf");
    }

    /** @return array<string, mixed> */
    private function present(Certificate $certificate): array
    {
        return [
            ...$certificate->only(['code', 'recipient_name', 'course_title']),
            'issued_at' => $certificate->issued_at->toIso8601String(),
        ];
    }
}
