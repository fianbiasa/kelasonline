<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

final class Reorder
{
    /**
     * Geser satu langkah ke atas atau ke bawah, lalu rapikan nomor urut semuanya.
     *
     * @param  Collection<int, covariant Model>  $siblings  urut sesuai posisi sekarang
     */
    public static function move(Collection $siblings, Model $item, string $direction): void
    {
        $ids = $siblings->modelKeys();
        $from = array_search($item->getKey(), $ids, true);
        $to = $from + ($direction === 'up' ? -1 : 1);

        if ($from === false || ! isset($ids[$to])) {
            return;
        }

        [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];

        DB::transaction(function () use ($ids, $item): void {
            foreach ($ids as $position => $id) {
                $item->newQuery()->whereKey($id)->update(['position' => $position]);
            }
        });
    }
}
