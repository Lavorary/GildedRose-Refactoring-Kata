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

  updateQuality() {
    for (const item of this.items) {
      if (!this.isBackstagePass(item) && !this.isAgedBrie(item)) {
        if (item.quality > MIN_QUALITY) {
          if (!this.isSulfuras(item)) {
            item.quality = item.quality - 1
          }
        }
      } else {
        if (item.quality < MAX_QUALITY) {
          item.quality = item.quality + 1
          if (this.isBackstagePass(item)) {
            if (item.sellIn < 11) {
              if (item.quality < MAX_QUALITY) {
                item.quality = item.quality + 1
              }
            }
            if (item.sellIn < 6) {
              if (item.quality < MAX_QUALITY) {
                item.quality = item.quality + 1
              }
            }
          }
        }
      }
      if (!this.isSulfuras(item)) {
        item.sellIn = item.sellIn - 1;
      }
      if (item.sellIn < MIN_QUALITY) {
        if (!this.isAgedBrie(item)) {
          if (!this.isBackstagePass(item)) {
            if (item.quality > MIN_QUALITY) {
              if (!this.isSulfuras(item)) {
                item.quality = item.quality - 1
              }
            }
          } else {
            item.quality = item.quality - item.quality
          }
        } else {
          if (item.quality < MAX_QUALITY) {
            item.quality = item.quality + 1
          }
        }
      }
    }

    return this.items;
  }
}
