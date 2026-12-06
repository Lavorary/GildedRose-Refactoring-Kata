export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED_PREFIX = 'Conjured';
const MAX_QUALITY = 50;
const MIN_QUALITY = 0;


export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  private isAgedBrie(item: Item): boolean {
    return item.name === AGED_BRIE;
  }

  private isBackstagePass(item: Item): boolean {
    return item.name === BACKSTAGE_PASSES;
  }

  private isSulfuras(item: Item): boolean {
    return item.name === SULFURAS;
  }

  private isConjured(item: Item): boolean {
    return item.name.startsWith(CONJURED_PREFIX);
  }

  private degradeRate(item: Item): number {
    return this.isConjured(item) ? 2 : 1;
  }

  private decreaseQuality(item: Item, amount = 1): void {
    if (item.quality > MIN_QUALITY) {
      item.quality = Math.max(MIN_QUALITY, item.quality - amount);
    }
  }

  private increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality = item.quality + 1;
    }
  }

  updateQuality() {
    for (const item of this.items) {
      if (this.isSulfuras(item)) {
        continue;
      }

      if (!this.isAgedBrie(item) && !this.isBackstagePass(item)) {
        this.decreaseQuality(item, this.degradeRate(item));
      } else {
        this.increaseQuality(item);

        if (this.isBackstagePass(item)) {
          if (item.sellIn < 11) {
            this.increaseQuality(item);
          }

          if (item.sellIn < 6) {
            this.increaseQuality(item);
          }
        }
      }

      item.sellIn = item.sellIn - 1;

      if (item.sellIn < 0) {
        if (!this.isAgedBrie(item)) {
          if (!this.isBackstagePass(item)) {
            this.decreaseQuality(item, this.degradeRate(item));
          } else {
            item.quality = item.quality - item.quality;
          }
        } else {
          this.increaseQuality(item);
        }
      }
    }

    return this.items;
  }
}
