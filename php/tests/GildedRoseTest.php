<?php

declare(strict_types=1);

namespace Tests;

use GildedRose\GildedRose;
use GildedRose\Item;
use PHPUnit\Framework\TestCase;

/**
 * Characterization tests for the current behavior of GildedRose::updateQuality().
 *
 * These tests lock in the legacy behavior as-is (including quirks) so the code can
 * be refactored safely. They are not statements of desired future behavior.
 */
final class GildedRoseTest extends TestCase
{
    /**
     * @return array{string, int, int} [name, sellIn, quality] after one update
     */
    private function updateItem(string $name, int $sellIn, int $quality): array
    {
        $items = [new Item($name, $sellIn, $quality)];
        $app = new GildedRose($items);
        $app->updateQuality();

        return [$items[0]->name, $items[0]->sellIn, $items[0]->quality];
    }

    public function testNormalItemDegradesByOneBeforeSellDate(): void
    {
        $this->assertSame(['+5 Dexterity Vest', 9, 19], $this->updateItem('+5 Dexterity Vest', 10, 20));
    }

    public function testNormalItemDegradesTwiceAsFastAfterSellDate(): void
    {
        $this->assertSame(['Elixir of the Mongoose', -1, 8], $this->updateItem('Elixir of the Mongoose', 0, 10));
    }

    public function testNormalItemQualityNeverGoesBelowZero(): void
    {
        $this->assertSame(['Elixir of the Mongoose', 4, 0], $this->updateItem('Elixir of the Mongoose', 5, 0));
        $this->assertSame(['Elixir of the Mongoose', -1, 0], $this->updateItem('Elixir of the Mongoose', 0, 0));
    }

    public function testAgedBrieIncreasesInQuality(): void
    {
        $this->assertSame(['Aged Brie', 1, 1], $this->updateItem('Aged Brie', 2, 0));
    }

    public function testAgedBrieIncreasesTwiceAsFastAfterSellDate(): void
    {
        // Current behavior: +1 before sell-in decrement effect, +1 more after sell date => +2 total.
        $this->assertSame(['Aged Brie', -1, 2], $this->updateItem('Aged Brie', 0, 0));
    }

    public function testAgedBrieQualityIsCappedAt50(): void
    {
        $this->assertSame(['Aged Brie', 4, 50], $this->updateItem('Aged Brie', 5, 50));
        $this->assertSame(['Aged Brie', -1, 50], $this->updateItem('Aged Brie', 0, 49));
    }

    public function testSulfurasNeverChanges(): void
    {
        $this->assertSame(
            ['Sulfuras, Hand of Ragnaros', 0, 80],
            $this->updateItem('Sulfuras, Hand of Ragnaros', 0, 80)
        );
        $this->assertSame(
            ['Sulfuras, Hand of Ragnaros', -1, 80],
            $this->updateItem('Sulfuras, Hand of Ragnaros', -1, 80)
        );
        $this->assertSame(
            ['Sulfuras, Hand of Ragnaros', 5, 80],
            $this->updateItem('Sulfuras, Hand of Ragnaros', 5, 80)
        );
    }

    public function testBackstagePassesIncreaseByOneWhenMoreThan10DaysLeft(): void
    {
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 14, 21],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 15, 20)
        );
    }

    public function testBackstagePassesIncreaseByTwoWhen10DaysOrLess(): void
    {
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 9, 27],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 10, 25)
        );
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 8, 27],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 9, 25)
        );
    }

    public function testBackstagePassesIncreaseByThreeWhen5DaysOrLess(): void
    {
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 4, 28],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 5, 25)
        );
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 3, 28],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 4, 25)
        );
    }

    public function testBackstagePassesDropToZeroAfterConcert(): void
    {
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', -1, 0],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 0, 25)
        );
    }

    public function testBackstagePassesQualityIsCappedAt50(): void
    {
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 9, 50],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 10, 49)
        );
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 4, 50],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 5, 49)
        );
        $this->assertSame(
            ['Backstage passes to a TAFKAL80ETC concert', 0, 50],
            $this->updateItem('Backstage passes to a TAFKAL80ETC concert', 1, 49)
        );
    }

    public function testConjuredItemsCurrentlyBehaveLikeNormalItems(): void
    {
        // Characterization: "Conjured" is not handled specially by the current implementation.
        $this->assertSame(['Conjured Mana Cake', 2, 5], $this->updateItem('Conjured Mana Cake', 3, 6));
        $this->assertSame(['Conjured Mana Cake', -1, 4], $this->updateItem('Conjured Mana Cake', 0, 6));
    }

    public function testThirtyDayReportMatchesCurrentBehavior(): void
    {
        // Golden-master style characterization: the full fixture output over 30 days.
        $expected = file_get_contents(__DIR__ . '/approvals/thirty-days.approved.txt');
        $this->assertNotFalse($expected, 'Expected golden master file to exist.');

        ob_start();
        $argv = ['', '30'];
        require __DIR__ . '/../fixtures/texttest_fixture.php';
        $actual = ob_get_clean();

        $this->assertSame($this->normalizeLineEndings($expected), $this->normalizeLineEndings((string) $actual));
    }

    private function normalizeLineEndings(string $value): string
    {
        return str_replace("\r\n", "\n", $value);
    }
}
