import { Item, GildedRose } from '@/gilded-rose';

describe('Gilded Rose characterization', () => {
  type Case = {
    name: string;
    sellIn: number;
    quality: number;
    days: number;
  };

  const cases: Case[] = [
    // Normal items
    { name: 'normal item', sellIn: 10, quality: 20, days: 15 },
    { name: 'normal item', sellIn: 0, quality: 10, days: 5 },
    { name: 'normal item', sellIn: 5, quality: 0, days: 5 },
    { name: 'normal item', sellIn: 1, quality: 1, days: 3 },

    // Aged Brie
    { name: 'Aged Brie', sellIn: 2, quality: 0, days: 10 },
    { name: 'Aged Brie', sellIn: -1, quality: 40, days: 10 },
    { name: 'Aged Brie', sellIn: 5, quality: 49, days: 5 },
    { name: 'Aged Brie', sellIn: 0, quality: 49, days: 5 },

    // Sulfuras
    { name: 'Sulfuras, Hand of Ragnaros', sellIn: 0, quality: 80, days: 5 },
    { name: 'Sulfuras, Hand of Ragnaros', sellIn: -1, quality: 80, days: 5 },
    { name: 'Sulfuras, Hand of Ragnaros', sellIn: 10, quality: 80, days: 5 },

    // Backstage passes
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 15, quality: 20, days: 20 },
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 10, quality: 45, days: 10 },
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 5, quality: 45, days: 10 },
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 5, quality: 49, days: 5 },
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 0, quality: 20, days: 2 },
    { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 1, quality: 20, days: 2 },

    // Conjured (current behavior - not yet implemented specially)
    { name: 'Conjured Mana Cake', sellIn: 3, quality: 6, days: 5 },
    { name: 'Conjured Mana Cake', sellIn: 0, quality: 10, days: 5 },
  ];

  function runCase({ name, sellIn, quality, days }: Case) {
    const gildedRose = new GildedRose([new Item(name, sellIn, quality)]);
    const log: string[] = [];
    log.push(`day 0: name=${name}, sellIn=${sellIn}, quality=${quality}`);
    for (let day = 1; day <= days; day++) {
      const [item] = gildedRose.updateQuality();
      log.push(`day ${day}: name=${item.name}, sellIn=${item.sellIn}, quality=${item.quality}`);
    }
    return log.join('\n');
  }

  it('captures current behavior for representative items', () => {
    const output = cases
      .map((c) => {
        const header = `CASE: ${c.name} | sellIn=${c.sellIn} | quality=${c.quality} | days=${c.days}`;
        return `${header}\n${runCase(c)}`;
      })
      .join('\n\n');

    expect(output).toMatchSnapshot();
  });

  it('captures current 30-day golden master output', () => {
    const items = [
      new Item('+5 Dexterity Vest', 10, 20),
      new Item('Aged Brie', 2, 0),
      new Item('Elixir of the Mongoose', 5, 7),
      new Item('Sulfuras, Hand of Ragnaros', 0, 80),
      new Item('Sulfuras, Hand of Ragnaros', -1, 80),
      new Item('Backstage passes to a TAFKAL80ETC concert', 15, 20),
      new Item('Backstage passes to a TAFKAL80ETC concert', 10, 49),
      new Item('Backstage passes to a TAFKAL80ETC concert', 5, 49),
      new Item('Conjured Mana Cake', 3, 6),
    ];

    const gildedRose = new GildedRose(items);
    const days = 30;
    let output = '';

    for (let i = 0; i < days + 1; i++) {
      output += `-------- day ${i} --------\n`;
      output += 'name, sellIn, quality\n';
      items.forEach((element) => {
        output += `${element.name}, ${element.sellIn}, ${element.quality}\n`;
      });
      output += '\n';
      gildedRose.updateQuality();
    }

    expect(output).toMatchSnapshot();
  });
});
