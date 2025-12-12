
import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'dog',
    label: '🐶 狗狗',
    value: '狗',
    subCategories: ['金毛', '拉布拉多', '哈士奇', '柯基', '泰迪', '边牧', '法斗', '柴犬', '萨摩耶', '博美', '比熊', '吉娃娃', '雪纳瑞', '其他']
  },
  {
    id: 'cat',
    label: '🐱 猫咪',
    value: '猫',
    subCategories: ['英短', '美短', '布偶', '加菲', '暹罗', '无毛猫', '狸花猫', '橘猫', '三花', '缅因猫', '孟加拉豹猫', '其他']
  },
  {
    id: 'bird',
    label: '🦜 鸟类',
    value: '鸟',
    subCategories: ['鹦鹉', '玄凤', '虎皮', '牡丹', '灰鹦鹉', '文鸟', '金丝雀', '鸽子', '八哥', '其他']
  },
  {
    id: 'rabbit',
    label: '🐰 兔子',
    value: '兔子',
    subCategories: ['垂耳兔', '侏儒兔', '道奇兔', '安哥拉兔', '其他']
  },
  {
    id: 'hamster',
    label: '🐹 仓鼠',
    value: '仓鼠',
    subCategories: ['金丝熊', '三线', '花枝鼠', '荷兰猪', '其他']
  },
  {
    id: 'turtle',
    label: '🐢 乌龟',
    value: '乌龟',
    subCategories: ['巴西龟', '草龟', '陆龟', '鳄龟', '其他']
  },
  {
    id: 'fish',
    label: '🐠 观赏鱼',
    value: '鱼',
    subCategories: ['金鱼', '锦鲤', '孔雀鱼', '斗鱼', '其他']
  },
  {
    id: 'other',
    label: '🦎 其他',
    value: '其他',
    subCategories: ['蜥蜴', '守宫', '蛇', '刺猬', '蜜袋鼯', '羊驼', '鸭子', '香猪', '貂', '蜘蛛']
  }
];
