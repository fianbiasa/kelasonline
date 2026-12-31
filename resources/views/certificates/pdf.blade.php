<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Sertifikat {{ $certificate->code }}</title>
    <style>
        @page { margin: 0; }
        body { margin: 0; font-family: Helvetica, sans-serif; color: #14213d; }
        .band { position: absolute; top: 0; left: 0; width: 14mm; height: 210mm; background: #14213d; }
        .accent { position: absolute; top: 0; left: 14mm; width: 3.5mm; height: 210mm; background: #fbc21d; }
        .content { position: absolute; top: 24mm; left: 36mm; width: 236mm; }
        .brand { font-size: 17pt; font-weight: bold; }
        .kind { margin-top: 24mm; font-size: 13pt; color: #566079; }
        .name { margin-top: 3mm; font-size: 42pt; font-weight: bold; line-height: 1.1; }
        .text { margin-top: 11mm; font-size: 13pt; color: #566079; }
        .course { margin-top: 2mm; font-size: 24pt; font-weight: bold; line-height: 1.2; }
        .footer { position: absolute; top: 160mm; left: 36mm; width: 236mm; }
        .footer td { vertical-align: bottom; font-size: 10pt; color: #566079; }
        .footer strong { display: block; margin-top: 1mm; font-size: 12pt; color: #14213d; }
        .qr { width: 27mm; height: 27mm; }
    </style>
</head>
<body>
    <div class="band"></div>
    <div class="accent"></div>
    <div class="content">
        <div class="brand">{{ config('app.name') }}</div>
        <div class="kind">Sertifikat penyelesaian diberikan kepada</div>
        <div class="name">{{ $certificate->recipient_name }}</div>
        <div class="text">yang telah menyelesaikan seluruh materi kursus</div>
        <div class="course">{{ $certificate->course_title }}</div>
    </div>
    <table class="footer" cellspacing="0" cellpadding="0">
        <tr>
            <td style="width: 62mm">Tanggal terbit<strong>{{ $certificate->issued_at->translatedFormat('j F Y') }}</strong></td>
            <td style="width: 62mm">Nomor sertifikat<strong>{{ $certificate->code }}</strong></td>
            <td style="text-align: right; padding-right: 5mm">Pindai untuk memeriksa keasliannya</td>
            <td style="width: 27mm"><img class="qr" src="{{ $qr }}" alt=""></td>
        </tr>
    </table>
</body>
</html>
