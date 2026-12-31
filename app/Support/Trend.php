<?php

namespace App\Support;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/**
 * Mengelompokkan tanggal per hari, minggu, atau bulan. Dihitung di PHP supaya sama di SQLite dan MariaDB.
 */
final class Trend
{
    /**
     * Setiap tanggal dihitung satu.
     *
     * @param  iterable<mixed>  $dates
     * @return Collection<int, array{at: CarbonInterface, value: int}>
     */
    public static function ones(iterable $dates): Collection
    {
        $rows = [];
        foreach ($dates as $date) {
            if ($date instanceof CarbonInterface) {
                $rows[] = ['at' => $date, 'value' => 1];
            }
        }

        return new Collection($rows);
    }

    /**
     * @param  Collection<int, covariant array{at: CarbonInterface, value: int}>  $rows
     * @return list<array{label: string, value: int}>
     */
    public static function daily(Collection $rows, int $days): array
    {
        return self::buckets($rows, $days, fn (int $back) => CarbonImmutable::today()->subDays($back), 'Y-m-d', 'j M');
    }

    /**
     * @param  Collection<int, covariant array{at: CarbonInterface, value: int}>  $rows
     * @return list<array{label: string, value: int}>
     */
    public static function weekly(Collection $rows, int $weeks): array
    {
        return self::buckets($rows, $weeks, fn (int $back) => CarbonImmutable::today()->startOfWeek(CarbonInterface::MONDAY)->subWeeks($back), 'o-W', 'j M');
    }

    /**
     * @param  Collection<int, covariant array{at: CarbonInterface, value: int}>  $rows
     * @return list<array{label: string, value: int}>
     */
    public static function monthly(Collection $rows, int $months): array
    {
        return self::buckets($rows, $months, fn (int $back) => CarbonImmutable::today()->startOfMonth()->subMonths($back), 'Y-m', 'M');
    }

    /**
     * Ubah penambahan per periode menjadi jumlah berjalan yang berakhir di $total.
     *
     * @param  list<array{label: string, value: int}>  $buckets
     * @return list<array{label: string, value: int}>
     */
    public static function cumulative(array $buckets, int $total): array
    {
        $running = $total - array_sum(array_column($buckets, 'value'));

        return array_map(function (array $bucket) use (&$running): array {
            $running += $bucket['value'];

            return ['label' => $bucket['label'], 'value' => $running];
        }, $buckets);
    }

    /**
     * @param  Collection<int, covariant array{at: CarbonInterface, value: int}>  $rows
     * @param  callable(int): CarbonImmutable  $start
     * @return list<array{label: string, value: int}>
     */
    private static function buckets(Collection $rows, int $count, callable $start, string $key, string $label): array
    {
        $totals = [];
        foreach ($rows as $row) {
            $bucket = $row['at']->format($key);
            $totals[$bucket] = ($totals[$bucket] ?? 0) + $row['value'];
        }

        $result = [];
        for ($back = $count - 1; $back >= 0; $back--) {
            $date = $start($back);
            $result[] = ['label' => $date->translatedFormat($label), 'value' => $totals[$date->format($key)] ?? 0];
        }

        return $result;
    }
}
