<?php

declare(strict_types=1);

namespace GildedRose;

final class GildedRose
{
    private const AGED_BRIE = 'Aged Brie';
    private const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
    private const SULFURAS = 'Sulfuras, Hand of Ragnaros';
    private const CONJURED_PREFIX = 'Conjured';
    private const MIN_QUALITY = 0;
    private const MAX_QUALITY = 50;

    private function isSulfuras(Item $item): bool
    {
        return $item->name === self::SULFURAS;
    }

    private function isAgedBrie(Item $item): bool
    {
        return $item->name === self::AGED_BRIE;
    }

    private function isBackstagePass(Item $item): bool
    {
        return $item->name === self::BACKSTAGE_PASSES;
    }

    private function isConjured(Item $item): bool
    {
        return str_starts_with($item->name, self::CONJURED_PREFIX);
    }

    private function degradeRate(Item $item): int
    {
        return $this->isConjured($item) ? 2 : 1;
    }

    private function decreaseQuality(Item $item, int $amount = 1): void
    {
        if ($item->quality > self::MIN_QUALITY) {
            $item->quality = max(self::MIN_QUALITY, $item->quality - $amount);
        }
    }

    private function increaseQuality(Item $item): void
    {
        if ($item->quality < self::MAX_QUALITY) {
            $item->quality = $item->quality + 1;
        }
    }


    /**
     * @param Item[] $items
     */
    public function __construct(
        private array $items
    )
    {
    }

    public function updateQuality(): void
    {
        foreach ($this->items as $item) {
            if ($this->isSulfuras($item)) {
                continue;
            }

            if (!$this->isAgedBrie($item) && !$this->isBackstagePass($item)) {
                $this->decreaseQuality($item, $this->degradeRate($item));
            } else {
                $this->increaseQuality($item);

                if ($this->isBackstagePass($item)) {
                    if ($item->sellIn < 11) {
                        $this->increaseQuality($item);
                    }

                    if ($item->sellIn < 6) {
                        $this->increaseQuality($item);
                    }
                }
            }

            $item->sellIn = $item->sellIn - 1;

            if ($item->sellIn < 0) {
                if (!$this->isAgedBrie($item)) {
                    if (!$this->isBackstagePass($item)) {
                        $this->decreaseQuality($item, $this->degradeRate($item));
                    } else {
                        $item->quality = $item->quality - $item->quality;
                    }
                } else {
                    $this->increaseQuality($item);
                }
            }
        }
    }
}