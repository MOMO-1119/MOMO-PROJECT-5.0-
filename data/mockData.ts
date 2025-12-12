
import { PetPost, PetHospital } from '../types';

export const MOCK_HOSPITALS: PetHospital[] = [
  {
    id: 'h1',
    name: '瑞鹏宠物医院 (中心店)',
    distance: '1.2km',
    rating: 4.9,
    address: '朝阳区建国路88号',
    phone: '010-88886666',
    openTime: '24小时营业',
    tags: ['急诊', '外科专科', '猫科友好'],
    imageUri: 'https://loremflickr.com/100/100/hospital,building'
  },
  {
    id: 'h2',
    name: '宠爱国际动物医院',
    distance: '2.5km',
    rating: 4.8,
    address: '海淀区中关村大街1号',
    phone: '010-66668888',
    openTime: '09:00-22:00',
    tags: ['骨科', '眼科', '异宠接诊'],
    imageUri: 'https://loremflickr.com/100/100/vet'
  },
  {
    id: 'h3',
    name: '芭比堂动物医院',
    distance: '3.8km',
    rating: 4.7,
    address: '朝阳区北苑路15号',
    phone: '010-12345678',
    openTime: '24小时营业',
    tags: ['眼科专家', '绝育疫苗'],
    imageUri: 'https://loremflickr.com/100/100/clinic'
  },
  {
    id: 'h4',
    name: '美联众合动物医院',
    distance: '4.2km',
    rating: 4.6,
    address: '丰台区南三环西路',
    phone: '010-87654321',
    openTime: '09:30-21:30',
    tags: ['心脏专科', '皮肤病'],
    imageUri: 'https://loremflickr.com/100/100/doctor'
  },
  {
    id: 'h5',
    name: '纳吉亚猫科专科医院',
    distance: '5.6km',
    rating: 5.0,
    address: '西城区西直门外大街',
    phone: '010-11223344',
    openTime: '09:00-20:00',
    tags: ['纯猫专科', '无惧紧迫'],
    imageUri: 'https://loremflickr.com/100/100/cat,hospital'
  }
];

export const INITIAL_POSTS: PetPost[] = [
  // --- DOGS ---
  {
    id: 'dog-1',
    title: '金毛背部出现大片红疹，瘙痒难耐',
    imageUri: 'https://loremflickr.com/400/500/goldenretriever,sick',
    description: '我家金毛最近一直蹭墙，背部毛发拨开全是红点，有些地方还有脓包，是不是因为最近下雨潮湿引起的？',
    author: '金毛大叔',
    avatar: 'https://loremflickr.com/50/50/man',
    likes: 342,
    timestamp: Date.now() - 10000000,
    tags: ['狗', '金毛', '皮肤病', '湿疹'],
    diagnosis: {
      condition: "急性湿疹 (Hot Spot)",
      severity: "medium",
      summary: "典型的高温高湿环境下引起的急性湿疹，俗称'热斑'。通常由跳蚤叮咬、过敏或毛发潮湿不干引起。",
      treatment_steps: ["剔除患处毛发保持干燥。", "使用碘伏消毒。", "佩戴伊丽莎白圈防止抓挠。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-2',
    title: '哈士奇偷吃了一只袜子，呕吐不止',
    imageUri: 'https://loremflickr.com/400/300/husky',
    description: '二哈趁我不注意吞了一只棉袜，现在精神萎靡，吐了三次黄水，需要立刻手术吗？',
    author: '拆家办主任',
    avatar: 'https://loremflickr.com/50/50/boy',
    likes: 890,
    timestamp: Date.now() - 500000,
    tags: ['狗', '哈士奇', '异物', '呕吐', '紧急'],
    diagnosis: {
      condition: "胃肠道异物梗阻",
      severity: "critical",
      summary: "吞食袜子极易造成肠道梗阻，呕吐黄水说明胃肠道已经受到刺激或堵塞。",
      treatment_steps: ["立即送医拍片确认位置。", "如果还在胃内可能通过内窥镜取出。", "若进入肠道可能需开腹手术。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-3',
    title: '柯基走路一瘸一拐，后腿无力',
    imageUri: 'https://loremflickr.com/400/400/corgi',
    description: '发现柯基跑完步回来后腿不敢着地，摸上去有点抖，平时比较胖。',
    author: '柯基小短腿',
    avatar: 'https://loremflickr.com/50/50/girl',
    likes: 210,
    timestamp: Date.now() - 2000000,
    tags: ['狗', '柯基', '骨骼', '关节炎'],
    diagnosis: {
      condition: "髋关节发育不良/关节炎",
      severity: "medium",
      summary: "柯基犬种常见问题，体重过大加重了关节负担。",
      treatment_steps: ["限制运动，静养。", "服用软骨素。", "减肥控制体重。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-4',
    title: '法斗呼吸声音很大，像打呼噜',
    imageUri: 'https://loremflickr.com/400/400/frenchbulldog',
    description: '即使是醒着的时候，呼吸声也像拉风箱一样，运动一会就喘不上气，舌头有点发紫。',
    author: '法斗麻麻',
    avatar: 'https://loremflickr.com/50/50/woman',
    likes: 156,
    timestamp: Date.now() - 3000000,
    tags: ['狗', '法斗', '呼吸道', '短鼻犬'],
    diagnosis: {
      condition: "短头颅综合征 (BOAS)",
      severity: "high",
      summary: "短鼻犬种常见结构性问题，软腭过长或鼻孔狭窄导致呼吸困难，缺氧导致舌头青紫。",
      treatment_steps: ["避免剧烈运动和高温。", "考虑手术矫正鼻孔或软腭。", "随时准备氧气瓶以防急救。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-5',
    title: '边牧频繁甩头，耳朵里面黑黑的',
    imageUri: 'https://loremflickr.com/400/450/bordercollie',
    description: '边牧最近老是甩头，抓耳朵，翻开看里面有很多黑褐色的脏东西，有酸臭味。',
    author: '牧羊人',
    avatar: 'https://loremflickr.com/50/50/doglover',
    likes: 420,
    timestamp: Date.now() - 4000000,
    tags: ['狗', '边牧', '耳螨', '真菌'],
    diagnosis: {
      condition: "耳螨或马拉色菌感染",
      severity: "low",
      summary: "耳道内黑褐色分泌物通常提示耳螨或真菌酵母菌混合感染。",
      treatment_steps: ["使用洗耳液彻底清洗耳道。", "滴入耳肤灵等治疗药膏。", "定期检查复查。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-6',
    title: '泰迪眼睛总是流泪，有泪痕',
    imageUri: 'https://loremflickr.com/400/400/poodle',
    description: '红棕色泰迪，眼睛下面两条深红色的泪痕，怎么擦都擦不掉，吃的是皇家狗粮。',
    author: '泰迪熊',
    avatar: 'https://loremflickr.com/50/50/user',
    likes: 110,
    timestamp: Date.now() - 5000000,
    tags: ['狗', '泰迪', '泪痕', '饮食'],
    diagnosis: {
      condition: "鼻泪管阻塞/饮食过咸",
      severity: "low",
      summary: "泪痕通常由鼻泪管不通或饮食中盐分/油脂过高引起。",
      treatment_steps: ["按摩眼角帮助疏通鼻泪管。", "更换低盐清淡的天然粮。", "使用去泪痕液擦拭。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-7',
    title: '拉布拉多太胖了，怎么减肥？',
    imageUri: 'https://loremflickr.com/400/500/labrador',
    description: '现在的体重已经80斤了，走路都喘，医生说必须减肥，有什么科学的方案吗？',
    author: '拉拉家长',
    avatar: 'https://loremflickr.com/50/50/person',
    likes: 567,
    timestamp: Date.now() - 6000000,
    tags: ['狗', '拉布拉多', '肥胖', '减肥'],
    diagnosis: {
      condition: "单纯性肥胖",
      severity: "medium",
      summary: "肥胖会引发心脏病、关节炎和糖尿病。",
      treatment_steps: ["更换减肥处方粮。", "减少零食投喂。", "增加游泳等对关节压力小的运动。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-8',
    title: '柴犬不让人碰爪子，一碰就咬',
    imageUri: 'https://loremflickr.com/400/300/shibainu',
    description: '想给它剪指甲，反应特别激烈，甚至下嘴咬人，是不是指甲扎进肉里了？',
    author: '阿柴',
    avatar: 'https://loremflickr.com/50/50/shiba',
    likes: 230,
    timestamp: Date.now() - 7000000,
    tags: ['狗', '柴犬', '行为', '指甲'],
    diagnosis: {
      condition: "指甲过长/甲沟炎",
      severity: "low",
      summary: "指甲过长弯曲扎入脚垫会引起剧痛，导致狗狗抗拒触碰。",
      treatment_steps: ["佩戴嘴套防止咬人。", "检查是否已扎入肉中，若有需就医处理。", "日常多在粗糙地面行走磨甲。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-9',
    title: '萨摩耶鼻子褪色变粉了',
    imageUri: 'https://loremflickr.com/400/400/samoyed',
    description: '原本黑黑的鼻子，冬天到了中间变成粉色了，是生病了吗？',
    author: '微笑天使',
    avatar: 'https://loremflickr.com/50/50/white',
    likes: 180,
    timestamp: Date.now() - 8000000,
    tags: ['狗', '萨摩耶', '雪鼻', '色素'],
    diagnosis: {
      condition: "雪鼻 (Snow Nose)",
      severity: "low",
      summary: "季节性色素减退，通常在冬季发生，由于日照不足和酶活性降低引起，非病理状态。",
      treatment_steps: ["无需特殊治疗。", "多晒太阳。", "补充海藻粉可能有助于色素沉淀。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-10',
    title: '博美咳嗽像卡了东西',
    imageUri: 'https://loremflickr.com/400/400/pomeranian',
    description: '一激动或者喝水急了就咳嗽，声音像鹅叫，很难受的样子。',
    author: '小博美',
    avatar: 'https://loremflickr.com/50/50/pom',
    likes: 310,
    timestamp: Date.now() - 9000000,
    tags: ['狗', '博美', '气管', '咳嗽'],
    diagnosis: {
      condition: "气管塌陷",
      severity: "medium",
      summary: "小型犬常见遗传病，气管软骨环变扁导致呼吸道狭窄。",
      treatment_steps: ["使用胸背带代替项圈。", "避免激动和剧烈运动。", "严重时需药物扩张气管。"],
      similar_cases: []
    }
  },
  {
    id: 'dog-11',
    title: '比熊犬嘴巴周围毛发发红',
    imageUri: 'https://loremflickr.com/400/400/bichonfrise',
    description: '比熊嘴巴和眼睛周围的毛都变红了，很难看，怎么洗也洗不掉。',
    author: '棉花糖',
    avatar: 'https://loremflickr.com/50/50/bichon',
    likes: 200,
    timestamp: Date.now() - 100000,
    tags: ['狗', '比熊', '泪痕', '氧化'],
    diagnosis: { condition: "毛发氧化/泪痕", severity: "low", summary: "唾液和眼泪中的卟啉导致毛发氧化变色。", treatment_steps: ["喝水后及时擦嘴。", "修剪污染毛发。", "保持眼部干燥。"], similar_cases: []}
  },
  {
    id: 'dog-12',
    title: '吉娃娃突然浑身发抖站不稳',
    imageUri: 'https://loremflickr.com/400/300/chihuahua',
    description: '没有受凉，突然就开始发抖，甚至有点抽搐，喂了点糖水好像好点了。',
    author: '吉吉',
    avatar: 'https://loremflickr.com/50/50/chihuahua',
    likes: 180,
    timestamp: Date.now() - 200000,
    tags: ['狗', '吉娃娃', '低血糖', '急症'],
    diagnosis: { condition: "低血糖休克", severity: "high", summary: "小型犬代谢快，长时间未进食易引发低血糖。", treatment_steps: ["立即口服葡萄糖水或蜂蜜水。", "少食多餐。", "注意保暖。"], similar_cases: []}
  },
  {
    id: 'dog-13',
    title: '雪纳瑞背上长了好多小疙瘩',
    imageUri: 'https://loremflickr.com/400/400/schnauzer',
    description: '背部沿脊柱两侧有很多像粉刺一样的小黑头和疙瘩，是皮肤病吗？',
    author: '老头狗',
    avatar: 'https://loremflickr.com/50/50/schnauzer',
    likes: 150,
    timestamp: Date.now() - 300000,
    tags: ['狗', '雪纳瑞', '皮肤病', '毛囊炎'],
    diagnosis: { condition: "雪纳瑞粉刺综合征", severity: "medium", summary: "品种特有的遗传性角化缺陷，毛囊易堵塞。", treatment_steps: ["使用药浴香波（过氧化苯甲酰）。", "补充维生素A。", "避免吃太油腻。"], similar_cases: []}
  },

  // --- CATS ---
  {
    id: 'cat-1',
    title: '英短下巴黑乎乎的有很多煤渣',
    imageUri: 'https://loremflickr.com/400/500/britishshorthair',
    description: '下巴上的毛根部全是黑点点，擦了还有，是不是传说中的黑下巴？',
    author: '英短铲屎官',
    avatar: 'https://loremflickr.com/50/50/catlover',
    likes: 540,
    timestamp: Date.now() - 1000000,
    tags: ['猫', '英短', '皮肤病', '毛囊炎'],
    diagnosis: {
      condition: "猫毛囊炎 (黑下巴)",
      severity: "low",
      summary: "由内分泌失调、塑料食盆细菌滋生或饮食过油引起。",
      treatment_steps: ["将塑料食盆换成陶瓷或不锈钢。", "清洁下巴，使用红霉素软膏。", "饮食清淡。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-2',
    title: '布偶猫软便，屁股上总是沾屎',
    imageUri: 'https://loremflickr.com/400/400/ragdoll',
    description: '玻璃胃名不虚传，稍微换个粮就软便，精神还可以，但是每天都要给它洗屁股。',
    author: '布偶仙女',
    avatar: 'https://loremflickr.com/50/50/rag',
    likes: 430,
    timestamp: Date.now() - 2000000,
    tags: ['猫', '布偶', '肠胃', '软便'],
    diagnosis: {
      condition: "饮食性肠胃不适/消化不良",
      severity: "low",
      summary: "布偶猫肠胃敏感，换粮过快或蛋白不耐受均可引起软便。",
      treatment_steps: ["喂食布拉迪酵母或益生菌。", "严格遵循7日换粮法。", "暂时喂食易消化的主食罐。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-3',
    title: '公猫频繁蹲猫砂盆但尿不出来',
    imageUri: 'https://loremflickr.com/400/300/americanshorthair',
    description: '急！我家美短公猫今天进厕所十几次了，每次都只滴几滴尿，还会嚎叫。',
    author: '美短爸爸',
    avatar: 'https://loremflickr.com/50/50/catdad',
    likes: 990,
    timestamp: Date.now() - 50000,
    tags: ['猫', '美短', '泌尿', '闭尿', '紧急'],
    diagnosis: {
      condition: "下泌尿道综合征 (FLUTD) / 尿闭",
      severity: "critical",
      summary: "极度危险！尿闭超过24小时会导致急性肾衰竭和膀胱破裂。",
      treatment_steps: ["立刻就医导尿！", "输液排毒。", "长期需多喝水，吃泌尿处方粮。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-4',
    title: '猫咪吐出来长条形的毛团',
    imageUri: 'https://loremflickr.com/400/500/tabbycat',
    description: '早上起来发现地上有一条像大便一样的毛球，猫咪吐完精神还可以，需要吃药吗？',
    author: '狸花猫奴',
    avatar: 'https://loremflickr.com/50/50/tabby',
    likes: 220,
    timestamp: Date.now() - 4000000,
    tags: ['猫', '狸花猫', '呕吐', '毛球'],
    diagnosis: {
      condition: "毛球症 (Hairball)",
      severity: "low",
      summary: "猫咪舔毛导致胃内积聚毛发，吐出是正常的自我保护机制。但频率过高需注意。",
      treatment_steps: ["定期喂食化毛膏或猫草。", "勤梳毛，减少食入死毛。", "观察是否有食欲下降。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-5',
    title: '加菲猫眼睛分泌物特别多，睁不开',
    imageUri: 'https://loremflickr.com/400/400/exoticshorthair',
    description: '异国短毛猫，每天眼睛都是红褐色的眼屎，擦了又流，是不是鼻支？',
    author: '加菲猫',
    avatar: 'https://loremflickr.com/50/50/garfield',
    likes: 310,
    timestamp: Date.now() - 5000000,
    tags: ['猫', '加菲', '眼部', '疱疹病毒'],
    diagnosis: {
      condition: "猫鼻支 (FHV) 或 鼻泪管问题",
      severity: "medium",
      summary: "加菲猫由于面部结构扁平，鼻泪管易堵塞。若伴有打喷嚏流鼻涕，则疑似猫鼻支。",
      treatment_steps: ["使用抗病毒眼药水。", "口服赖氨酸增强免疫。", "保持面部清洁干燥。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-6',
    title: '无毛猫皮肤出油特别严重，身上有红斑',
    imageUri: 'https://loremflickr.com/400/500/sphynx',
    description: '斯芬克斯猫，几天不洗澡就全是油，最近背上还起了很多红疹子。',
    author: '无毛猫控',
    avatar: 'https://loremflickr.com/50/50/sphynxlover',
    likes: 150,
    timestamp: Date.now() - 6000000,
    tags: ['猫', '无毛猫', '皮肤病', '油脂'],
    diagnosis: {
      condition: "皮脂溢/马拉色菌皮炎",
      severity: "medium",
      summary: "无毛猫没有毛发吸收油脂，极易堆积皮脂导致真菌感染。",
      treatment_steps: ["定期使用去油沐浴露洗澡。", "局部涂抹抗真菌药膏。", "穿纯棉衣服吸汗。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-7',
    title: '小猫捡回来一直打喷嚏流鼻涕',
    imageUri: 'https://loremflickr.com/400/400/kitten',
    description: '刚救助的流浪小奶猫，眼睛糊住了，鼻子冒泡泡，不怎么吃东西。',
    author: '爱心救助',
    avatar: 'https://loremflickr.com/50/50/volunteer',
    likes: 670,
    timestamp: Date.now() - 100000,
    tags: ['猫', '流浪猫', '感冒', '猫鼻支', '三花'],
    diagnosis: {
      condition: "上呼吸道感染 (URI)",
      severity: "high",
      summary: "幼猫常见的'感冒'，通常由疱疹病毒或杯状病毒引起，若不治疗可能导致失明或肺炎。",
      treatment_steps: ["保温。", "喂食多西环素或阿莫西林（遵医嘱）。", "清理眼鼻分泌物，强行喂食高营养流食。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-8',
    title: '猫咪嘴巴很臭，牙龈红肿',
    imageUri: 'https://loremflickr.com/400/300/gingercat',
    description: '靠近它能闻到一股腐烂的味道，吃饭的时候会突然叫一声跑开，好像很疼。',
    author: '大橘为重',
    avatar: 'https://loremflickr.com/50/50/ginger',
    likes: 280,
    timestamp: Date.now() - 8000000,
    tags: ['猫', '橘猫', '口腔', '口炎', '牙结石'],
    diagnosis: {
      condition: "猫口炎/牙龈炎",
      severity: "high",
      summary: "猫口炎极其痛苦，表现为口臭、流口水、进食困难。可能由免疫系统问题或牙结石引起。",
      treatment_steps: ["抗生素消炎止痛。", "洁牙或拔牙治疗（全口拔牙是根治手段之一）。", "补充维生素B。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-9',
    title: '暹罗猫到了晚上就一直叫唤',
    imageUri: 'https://loremflickr.com/400/500/siamesecat',
    description: '叫声像婴儿哭一样，特别大声，满地打滚，还撅屁股，是不是发情了？',
    author: '黑脸包公',
    avatar: 'https://loremflickr.com/50/50/siam',
    likes: 330,
    timestamp: Date.now() - 9000000,
    tags: ['猫', '暹罗', '行为', '发情'],
    diagnosis: {
      condition: "发情期表现",
      severity: "low",
      summary: "母猫发情典型症状：嚎叫、打滚、翘臀。公猫则可能乱尿。",
      treatment_steps: ["发情结束后尽快安排绝育。", "关好门窗防止走失。", "安抚情绪。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-10',
    title: '猫咪指甲剪出血了怎么办？',
    imageUri: 'https://loremflickr.com/400/400/catpaw',
    description: '剪指甲剪到了血线，血流不止，猫咪吓得躲床底下了。',
    author: '新手铲屎官',
    avatar: 'https://loremflickr.com/50/50/noob',
    likes: 190,
    timestamp: Date.now() - 1000000,
    tags: ['猫', '外伤', '急救', '指甲'],
    diagnosis: {
      condition: "指甲血线损伤",
      severity: "low",
      summary: "剪到血管会导致出血和疼痛，但通常不致命。",
      treatment_steps: ["使用止血粉按压伤口。", "若无止血粉，可用玉米淀粉或肥皂按压。", "安抚猫咪，暂停修剪。"],
      similar_cases: []
    }
  },
  {
    id: 'cat-11',
    title: '缅因猫突然张口呼吸，后腿瘫痪',
    imageUri: 'https://loremflickr.com/400/400/mainecoon',
    description: '玩得好好的突然倒地，张大嘴呼吸，后腿好像没有知觉了，摸上去冰凉。',
    author: '巨猫',
    avatar: 'https://loremflickr.com/50/50/maine',
    likes: 410,
    timestamp: Date.now() - 10000,
    tags: ['猫', '缅因猫', '心脏病', '急症'],
    diagnosis: { condition: "肥厚性心肌病 (HCM) / 动脉血栓", severity: "critical", summary: "缅因猫遗传病。血栓堵塞股动脉导致后肢瘫痪发凉，极其痛苦。", treatment_steps: ["立即吸氧。", "送医抢救（溶栓、止痛）。", "预后通常较差。"], similar_cases: []}
  },
  {
    id: 'cat-12',
    title: '豹猫精力太旺盛，半夜跑酷',
    imageUri: 'https://loremflickr.com/400/400/bengal',
    description: '孟加拉豹猫，每天半夜像疯了一样在家里飞檐走壁，还咬人。',
    author: '豹纹',
    avatar: 'https://loremflickr.com/50/50/bengal',
    likes: 180,
    timestamp: Date.now() - 500000,
    tags: ['猫', '孟加拉豹猫', '行为'],
    diagnosis: { condition: "运动量不足", severity: "low", summary: "豹猫拥有野生血统，精力远超普通家猫。", treatment_steps: ["使用猫轮（跑轮）消耗精力。", "遛猫。", "睡前高强度陪玩半小时。"], similar_cases: []}
  },

  // --- BIRDS ---
  {
    id: 'bird-1',
    title: '玄凤鹦鹉一直炸毛嗜睡',
    imageUri: 'https://loremflickr.com/400/400/cockatiel',
    description: '这几天都缩在栖木上，羽毛蓬松，闭着眼睛，拉的屎不成形。',
    author: '鸟语者',
    avatar: 'https://loremflickr.com/50/50/bird',
    likes: 120,
    timestamp: Date.now() - 500000,
    tags: ['鸟', '鹦鹉', '玄凤', '炸毛'],
    diagnosis: {
      condition: "鸟类患病通用症状（如肠炎/感冒）",
      severity: "high",
      summary: "鸟类极善于隐藏病情，一旦炸毛嗜睡说明病情已经较重。需立即保温。",
      treatment_steps: ["开启保温灯保持30度左右。", "电解质水防脱水。", "送医检查粪便。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-2',
    title: '灰鹦鹉把胸前的毛都拔光了',
    imageUri: 'https://loremflickr.com/400/500/greyparrot',
    description: '最近很焦虑，自己啄羽毛，胸口都秃了，是不是抑郁了？',
    author: '灰机',
    avatar: 'https://loremflickr.com/50/50/grey',
    likes: 450,
    timestamp: Date.now() - 8000000,
    tags: ['鸟', '鹦鹉', '灰鹦鹉', '啄羽'],
    diagnosis: {
      condition: "啄羽症 (Feather Plucking)",
      severity: "medium",
      summary: "心理因素（无聊、焦虑）或生理因素（皮肤病、寄生虫）导致。",
      treatment_steps: ["佩戴伊丽莎白圈。", "提供更多丰容玩具和陪伴。", "排除皮肤寄生虫。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-3',
    title: '虎皮鹦鹉嘴壳变得很长',
    imageUri: 'https://loremflickr.com/400/400/budgie',
    description: '最近发现它的嘴巴长得特别快，都有点弯曲了，吃东西不方便。',
    author: '皮皮',
    avatar: 'https://loremflickr.com/50/50/budgie',
    likes: 88,
    timestamp: Date.now() - 9000000,
    tags: ['鸟', '鹦鹉', '虎皮', '喙'],
    diagnosis: {
      condition: "喙过度生长/疥癣",
      severity: "medium",
      summary: "缺乏磨牙物、肝脏疾病或疥癣螨感染都可能导致。",
      treatment_steps: ["提供墨鱼骨磨牙。", "检查是否有疥癣（面部结痂）。", "请专业人士修剪喙部。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-4',
    title: '牡丹鹦鹉卡蛋了怎么办',
    imageUri: 'https://loremflickr.com/400/300/lovebird',
    description: '母鸟屁股很大，趴窝里喘气，好像难产了，很痛苦的样子。',
    author: '桃面',
    avatar: 'https://loremflickr.com/50/50/love',
    likes: 560,
    timestamp: Date.now() - 10000,
    tags: ['鸟', '鹦鹉', '牡丹', '卡蛋', '紧急'],
    diagnosis: {
      condition: "卵滞留 (Egg Binding)",
      severity: "critical",
      summary: "由于缺钙、寒冷或蛋过大导致无法产出，会压迫内脏导致死亡。",
      treatment_steps: ["保温保湿。", "肛门滴油润滑。", "若无法自行排出需立即就医手术。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-5',
    title: '金丝雀突然不唱歌了',
    imageUri: 'https://loremflickr.com/400/400/canary',
    description: '以前每天早上都叫，最近换羽期之后就不叫了，精神还可以。',
    author: '金嗓子',
    avatar: 'https://loremflickr.com/50/50/canary',
    likes: 60,
    timestamp: Date.now() - 12000000,
    tags: ['鸟', '文鸟', '金丝雀', '换羽'],
    diagnosis: {
      condition: "换羽期生理反应",
      severity: "low",
      summary: "换羽期消耗大量能量，停止鸣叫是正常现象。也需注意是否有气管螨。",
      treatment_steps: ["补充高蛋白饲料。", "保持环境安静。", "观察呼吸是否有杂音。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-6',
    title: '鸽子翅膀下垂，飞不起来',
    imageUri: 'https://loremflickr.com/400/500/pigeon',
    description: '捡到一只鸽子，一边翅膀拖在地上，好像是断了。',
    author: '和平鸽',
    avatar: 'https://loremflickr.com/50/50/pigeon',
    likes: 210,
    timestamp: Date.now() - 200000,
    tags: ['鸟', '鸽子', '骨折', '外伤'],
    diagnosis: {
      condition: "翅膀骨折/软组织挫伤",
      severity: "medium",
      summary: "撞击或人为伤害导致。需固定断端以便愈合。",
      treatment_steps: ["8字包扎法固定翅膀。", "限制活动。", "补充钙质。"],
      similar_cases: []
    }
  },
  {
    id: 'bird-7',
    title: '小太阳鹦鹉拉血便',
    imageUri: 'https://loremflickr.com/400/400/conure',
    description: '便便里带有鲜红色的血，精神很差，是不是球虫？',
    author: '太阳花',
    avatar: 'https://loremflickr.com/50/50/sun',
    likes: 340,
    timestamp: Date.now() - 300000,
    tags: ['鸟', '鹦鹉', '血便', '球虫'],
    diagnosis: { condition: "球虫感染/重金属中毒", severity: "high", summary: "血便提示肠道出血，可能由球虫、细菌感染或误食重金属引起。", treatment_steps: ["送医化验便便。", "驱虫。", "使用排毒护肝药物。"], similar_cases: []}
  },
  {
    id: 'bird-8',
    title: '八哥鸟拉稀，羽毛很脏',
    imageUri: 'https://loremflickr.com/400/400/starling',
    description: '吃了点水果后就开始拉稀水，屁股周围的毛都湿了。',
    author: '老王',
    avatar: 'https://loremflickr.com/50/50/oldman',
    likes: 90,
    timestamp: Date.now() - 100000,
    tags: ['鸟', '八哥', '腹泻', '肠胃'],
    diagnosis: { condition: "肠胃炎", severity: "medium", summary: "水果水分过多或不洁导致。", treatment_steps: ["停止喂水果，只喂干饲料。", "喂食益生菌或土霉素。", "注意保温。"], similar_cases: []}
  },

  // --- RABBITS ---
  {
    id: 'rabbit-1',
    title: '垂耳兔不吃不喝，肚子很硬',
    imageUri: 'https://loremflickr.com/400/300/loprabbit',
    description: '已经一天没吃草了，也没有大便，摸肚子鼓鼓的，是不是积食了？',
    author: '兔兔那么可爱',
    avatar: 'https://loremflickr.com/50/50/rabbit',
    likes: 410,
    timestamp: Date.now() - 50000,
    tags: ['兔子', '垂耳兔', '积食', '肠胃滞留', '紧急'],
    diagnosis: {
      condition: "胃肠道停滞 (GI Stasis)",
      severity: "critical",
      summary: "兔子消化系统一旦停止工作，会在24小时内致命。肚子硬提示胀气。",
      treatment_steps: ["立即就医使用促进肠胃蠕动药物。", "灌服草粉。", "按摩腹部（需专业指导）。"],
      similar_cases: []
    }
  },
  {
    id: 'rabbit-2',
    title: '侏儒兔耳朵里有结痂',
    imageUri: 'https://loremflickr.com/400/400/dwarfrabbit',
    description: '耳朵里面有很多黄褐色的硬壳，它一直抓，皮都抓破了。',
    author: '小短手',
    avatar: 'https://loremflickr.com/50/50/dwarf',
    likes: 220,
    timestamp: Date.now() - 4000000,
    tags: ['兔子', '侏儒兔', '耳螨', '皮肤病'],
    diagnosis: {
      condition: "兔耳螨 (Psoroptes cuniculi)",
      severity: "medium",
      summary: "高度传染性的寄生虫，会形成厚厚的结痂。",
      treatment_steps: ["不要强行剥离结痂！会出血。", "滴入伊维菌素溶液。", "软化结痂后清理。"],
      similar_cases: []
    }
  },
  {
    id: 'rabbit-3',
    title: '道奇兔牙齿太长戳到嘴唇',
    imageUri: 'https://loremflickr.com/400/400/dutchrabbit',
    description: '吃东西掉出来，检查发现门牙歪了，很长。',
    author: '黑白配',
    avatar: 'https://loremflickr.com/50/50/dutch',
    likes: 150,
    timestamp: Date.now() - 6000000,
    tags: ['兔子', '道奇兔', '牙齿', '咬合不正'],
    diagnosis: {
      condition: "牙齿咬合不正",
      severity: "medium",
      summary: "兔子牙齿终身生长，若咬合不正无法磨损，会刺穿牙龈或脸颊。",
      treatment_steps: ["定期剪牙或磨牙。", "提供无限量提摩西草。", "严重者需拔牙。"],
      similar_cases: []
    }
  },
  {
    id: 'rabbit-4',
    title: '安哥拉兔毛球症',
    imageUri: 'https://loremflickr.com/400/400/angorarabbit',
    description: '大便变小变黑，有时候连在一起像串珠一样。',
    author: '毛球控',
    avatar: 'https://loremflickr.com/50/50/angora',
    likes: 180,
    timestamp: Date.now() - 200000,
    tags: ['兔子', '安哥拉兔', '毛球', '肠胃'],
    diagnosis: { condition: "毛球阻塞初期", severity: "medium", summary: "长毛兔极易吞食过多毛发。", treatment_steps: ["喂食化毛膏。", "大量吃草。", "勤梳毛。"], similar_cases: []}
  },

  // --- HAMSTERS ---
  {
    id: 'hamster-1',
    title: '金丝熊屁股湿漉漉的，有臭味',
    imageUri: 'https://loremflickr.com/400/300/hamster',
    description: '精神不好，一直睡觉，尾巴那里全是湿的，拉肚子了。',
    author: '鼠鼠',
    avatar: 'https://loremflickr.com/50/50/hamster',
    likes: 330,
    timestamp: Date.now() - 10000,
    tags: ['仓鼠', '金丝熊', '湿尾', '紧急'],
    diagnosis: {
      condition: "湿尾症 (Wet Tail)",
      severity: "critical",
      summary: "幼年仓鼠高发的细菌性肠炎，死亡率极高，需立即隔离治疗。",
      treatment_steps: ["使用庆大霉素或专门的湿尾药。", "补充电解质水。", "彻底消毒笼具。"],
      similar_cases: []
    }
  },
  {
    id: 'hamster-2',
    title: '三线仓鼠背上长了个大包',
    imageUri: 'https://loremflickr.com/400/400/dwarfhamster',
    description: '背部突然鼓起来一个包，摸上去软软的，好像还在变大。',
    author: '小三线',
    avatar: 'https://loremflickr.com/50/50/dwarfhamster',
    likes: 120,
    timestamp: Date.now() - 3000000,
    tags: ['仓鼠', '三线', '肿瘤', '脓肿'],
    diagnosis: {
      condition: "皮下脓肿或肿瘤",
      severity: "medium",
      summary: "打架受伤感染可能导致脓肿，老年仓鼠易发肿瘤。",
      treatment_steps: ["若为脓肿需切开排脓。", "外涂消炎药膏。", "若为肿瘤需评估手术风险。"],
      similar_cases: []
    }
  },
  {
    id: 'hamster-3',
    title: '花枝鼠呼吸有杂音',
    imageUri: 'https://loremflickr.com/400/400/rat',
    description: '呼吸像打呼噜一样，还会发出咕咕的声音，鼻子有红色的分泌物。',
    author: '花枝',
    avatar: 'https://loremflickr.com/50/50/rat',
    likes: 210,
    timestamp: Date.now() - 500000,
    tags: ['仓鼠', '花枝鼠', '呼吸道', '支原体'],
    diagnosis: { condition: "支原体肺炎", severity: "high", summary: "花枝鼠极其常见且顽固的呼吸道疾病。", treatment_steps: ["使用多西环素或恩诺沙星。", "雾化治疗。", "保持环境无尘。"], similar_cases: []}
  },
  {
    id: 'hamster-4',
    title: '荷兰猪不吃东西，牙齿磨牙声音大',
    imageUri: 'https://loremflickr.com/400/400/guineapig',
    description: '猪猪今天不吃草，一直磨牙，流口水，下巴湿了。',
    author: '豚鼠车车',
    avatar: 'https://loremflickr.com/50/50/guinea',
    likes: 250,
    timestamp: Date.now() - 100000,
    tags: ['仓鼠', '荷兰猪', '牙齿', '拒食'],
    diagnosis: { condition: "臼齿过长", severity: "high", summary: "臼齿过长会锁住下巴，导致无法进食，很快会饿死。", treatment_steps: ["立即就医剪牙/磨牙。", "强制喂食草粉。", "增加牧草摄入。"], similar_cases: []}
  },

  // --- TURTLES ---
  {
    id: 'turtle-1',
    title: '巴西龟眼睛肿得像金鱼眼',
    imageUri: 'https://loremflickr.com/400/300/turtle',
    description: '两只眼睛都肿起来了，白白的，睁不开，也不吃东西。',
    author: '忍者神龟',
    avatar: 'https://loremflickr.com/50/50/turtle',
    likes: 560,
    timestamp: Date.now() - 2000000,
    tags: ['乌龟', '巴西龟', '白眼病', '眼部'],
    diagnosis: {
      condition: "白眼病 (瞬膜炎)",
      severity: "medium",
      summary: "水质恶化引起的细菌感染，常见于春季。",
      treatment_steps: ["干养，每天泡水半小时。", "涂抹红霉素眼膏或滴眼药水。", "彻底换水消毒容器。"],
      similar_cases: []
    }
  },
  {
    id: 'turtle-2',
    title: '陆龟拉稀，大便不成形',
    imageUri: 'https://loremflickr.com/400/400/tortoise',
    description: '苏卡达陆龟，拉出来的全是水，酸臭味，最近喂了生菜。',
    author: '坦克',
    avatar: 'https://loremflickr.com/50/50/tortoise',
    likes: 310,
    timestamp: Date.now() - 500000,
    tags: ['乌龟', '陆龟', '肠胃', '拉稀'],
    diagnosis: {
      condition: "肠胃炎/寄生虫",
      severity: "medium",
      summary: "水分摄入过多（如喂生菜）或原虫感染。",
      treatment_steps: ["停止喂食高水分蔬菜，喂食干草。", "补充BAC益生菌。", "化验便便驱虫。"],
      similar_cases: []
    }
  },
  {
    id: 'turtle-3',
    title: '草龟腐皮腐甲',
    imageUri: 'https://loremflickr.com/400/400/pondslider',
    description: '爪子上有白色的絮状物，背甲上有一块烂了，有臭味。',
    author: '养龟人',
    avatar: 'https://loremflickr.com/50/50/turtle2',
    likes: 180,
    timestamp: Date.now() - 3000000,
    tags: ['乌龟', '草龟', '腐皮', '腐甲'],
    diagnosis: { condition: "腐皮病/腐甲病", severity: "medium", summary: "真菌或细菌感染。", treatment_steps: ["剔除腐烂部位。", "涂抹聚维酮碘。", "干养愈合。"], similar_cases: []}
  },
  {
    id: 'turtle-4',
    title: '鳄龟咬伤同伴',
    imageUri: 'https://loremflickr.com/400/400/snappingturtle',
    description: '两只养一起，一只尾巴被咬断了。',
    author: '霸王',
    avatar: 'https://loremflickr.com/50/50/snap',
    likes: 120,
    timestamp: Date.now() - 100000,
    tags: ['乌龟', '鳄龟', '外伤'],
    diagnosis: { condition: "外伤感染", severity: "medium", summary: "鳄龟凶猛，必须单养。", treatment_steps: ["隔离饲养。", "伤口消毒云南白药。", "干养静养。"], similar_cases: []}
  },

  // --- FISH ---
  {
    id: 'fish-1',
    title: '金鱼身上有白点，蹭缸',
    imageUri: 'https://loremflickr.com/400/300/goldfish',
    description: '浑身像是撒了盐一样，有很多小白点，鱼一直往石头上蹭。',
    author: '年年有鱼',
    avatar: 'https://loremflickr.com/50/50/fish',
    likes: 420,
    timestamp: Date.now() - 500000,
    tags: ['鱼', '金鱼', '白点病', '寄生虫'],
    diagnosis: {
      condition: "白点病 (小瓜虫病)",
      severity: "medium",
      summary: "常见寄生虫病，低温易发。",
      treatment_steps: ["逐步升温至28-30度（小瓜虫无法生存）。", "加入白点净或粗盐。", "加强过滤。"],
      similar_cases: []
    }
  },
  {
    id: 'fish-2',
    title: '斗鱼尾巴烂了，像被烧焦一样',
    imageUri: 'https://loremflickr.com/400/400/betta',
    description: '原本很漂亮的尾巴，现在边缘发黑腐烂，越来越短。',
    author: '泰斗',
    avatar: 'https://loremflickr.com/50/50/betta',
    likes: 310,
    timestamp: Date.now() - 2000000,
    tags: ['鱼', '斗鱼', '烂尾', '细菌'],
    diagnosis: {
      condition: "烂尾病/烧尾",
      severity: "medium",
      summary: "水质过酸、氨氮过高引起的细菌感染。",
      treatment_steps: ["困水换水，改善水质。", "使用黄粉（呋喃西林）药浴。", "加入榄仁叶调节酸碱度。"],
      similar_cases: []
    }
  },
  {
    id: 'fish-3',
    title: '锦鲤趴缸不动，身上充血',
    imageUri: 'https://loremflickr.com/400/400/koi',
    description: '不爱游动，沉在水底，身体表面有红血丝。',
    author: '锦鲤大王',
    avatar: 'https://loremflickr.com/50/50/koi',
    likes: 200,
    timestamp: Date.now() - 100000,
    tags: ['鱼', '锦鲤', '出血病', '细菌'],
    diagnosis: { condition: "出血性败血症", severity: "high", summary: "病毒或细菌引起，传染性强。", treatment_steps: ["隔离病鱼。", "全缸消毒。", "投喂抗生素饵料。"], similar_cases: []}
  },
  {
    id: 'fish-4',
    title: '孔雀鱼针尾',
    imageUri: 'https://loremflickr.com/400/400/guppy',
    description: '小鱼苗尾巴缩成一根针，游不动，大批死亡。',
    author: '爆缸了',
    avatar: 'https://loremflickr.com/50/50/guppy',
    likes: 150,
    timestamp: Date.now() - 300000,
    tags: ['鱼', '孔雀鱼', '针尾', '寄生虫'],
    diagnosis: { condition: "针尾病（三代虫）", severity: "high", summary: "幼鱼杀手，通常由水质突变或寄生虫引起。", treatment_steps: ["换水1/3。", "土霉素药浴。", "保持水温恒定。"], similar_cases: []}
  },

  // --- OTHER ---
  {
    id: 'other-1',
    title: '守宫不吃东西，尾巴变细',
    imageUri: 'https://loremflickr.com/400/300/gecko',
    description: '豹纹守宫拒食半个月了，尾巴越来越细（牙签尾），是不是有寄生虫？',
    author: '爬宠之家',
    avatar: 'https://loremflickr.com/50/50/lizard',
    likes: 220,
    timestamp: Date.now() - 4000000,
    tags: ['其他', '守宫', '肠胃', '寄生虫'],
    diagnosis: {
      condition: "肠炎/隐孢子虫感染",
      severity: "high",
      summary: "尾巴消瘦（枯尾）提示严重营养不良或吸收障碍。",
      treatment_steps: ["送医化验便便。", "填喂BAC和流食。", "使用甲硝唑（遵医嘱）。"],
      similar_cases: []
    }
  },
  {
    id: 'other-2',
    title: '小香猪皮肤干燥起皮，蹭痒',
    imageUri: 'https://loremflickr.com/400/400/pig',
    description: '身上好多皮屑，它一直蹭墙，皮都蹭破了。',
    author: '居居',
    avatar: 'https://loremflickr.com/50/50/pig',
    likes: 180,
    timestamp: Date.now() - 2000000,
    tags: ['其他', '香猪', '皮肤病', '螨虫'],
    diagnosis: {
      condition: "猪疥螨",
      severity: "medium",
      summary: "非常顽固的寄生虫病，会导致皮肤增厚、结痂。",
      treatment_steps: ["注射伊维菌素。", "药浴。", "环境彻底杀虫。"],
      similar_cases: []
    }
  },
  {
    id: 'other-3',
    title: '柯尔鸭脚掌长了个大包',
    imageUri: 'https://loremflickr.com/400/400/duck',
    description: '走路一瘸一拐，脚掌中间肿了好大一块，摸着热热的。',
    author: '加油鸭',
    avatar: 'https://loremflickr.com/50/50/duck',
    likes: 350,
    timestamp: Date.now() - 500000,
    tags: ['其他', '鸭子', '禽掌炎', '外伤'],
    diagnosis: {
      condition: "禽掌炎 (Bumblefoot)",
      severity: "medium",
      summary: "地面粗糙或细菌感染导致脚掌化脓。",
      treatment_steps: ["清创排脓。", "包扎伤口。", "提供柔软的垫料。"],
      similar_cases: []
    }
  },
  {
    id: 'other-4',
    title: '羊驼吐口水，不反刍',
    imageUri: 'https://loremflickr.com/400/400/alpaca',
    description: '草泥马今天不吃草，一直吐绿水，肚子胀大。',
    author: '神兽饲养员',
    avatar: 'https://loremflickr.com/50/50/alpaca',
    likes: 550,
    timestamp: Date.now() - 100000,
    tags: ['其他', '羊驼', '积食', '胀气'],
    diagnosis: {
      condition: "瘤胃积食/胀气",
      severity: "high",
      summary: "反刍动物若停止反刍且胀气，可能危及生命。",
      treatment_steps: ["穿刺放气（兽医操作）。", "灌服消胀药。", "加强运动。"],
      similar_cases: []
    }
  },
  {
    id: 'other-5',
    title: '蛇拒食，嘴巴闭不上',
    imageUri: 'https://loremflickr.com/400/400/snake',
    description: '玉米蛇一个月没吃了，嘴巴边缘有粘液，总是张着嘴呼吸。',
    author: '蛇精病',
    avatar: 'https://loremflickr.com/50/50/snake',
    likes: 130,
    timestamp: Date.now() - 600000,
    tags: ['其他', '蛇', '肺炎', '口腔炎'],
    diagnosis: { condition: "口腔炎/肺炎", severity: "high", summary: "口腔感染会导致拒食，张嘴呼吸提示呼吸道感染。", treatment_steps: ["清理口腔坏死组织。", "注射抗生素。", "提高饲养温度。"], similar_cases: []}
  },
  {
    id: 'other-6',
    title: '蜥蜴缺钙，四肢无力',
    imageUri: 'https://loremflickr.com/400/400/beardeddragon',
    description: '鬃狮蜥爬不动，腿软软的，还有点抽搐。',
    author: '龙妈',
    avatar: 'https://loremflickr.com/50/50/dragon',
    likes: 160,
    timestamp: Date.now() - 800000,
    tags: ['其他', '蜥蜴', 'MBD', '缺钙'],
    diagnosis: { condition: "代谢性骨病 (MBD)", severity: "high", summary: "缺乏UVB灯照或钙质补充导致骨骼软化。", treatment_steps: ["更换合格的UVB灯。", "补充液体钙。", "多晒太阳。"], similar_cases: []}
  },
  {
    id: 'other-7',
    title: '貂脱毛，肚子变大',
    imageUri: 'https://loremflickr.com/400/400/ferret',
    description: '安格鲁貂尾巴秃了，肚子却越来越大，但是并不胖。',
    author: '雪貂',
    avatar: 'https://loremflickr.com/50/50/ferret',
    likes: 190,
    timestamp: Date.now() - 900000,
    tags: ['其他', '貂', '肾上腺', '肿瘤'],
    diagnosis: { condition: "肾上腺疾病", severity: "medium", summary: "雪貂常见病，表现为对称性脱毛和腹部肿大。", treatment_steps: ["植入素注射抑制激素。", "手术切除肾上腺。", "终身药物控制。"], similar_cases: []}
  },
  {
    id: 'other-8',
    title: '蜘蛛缩成一团，腿不伸直',
    imageUri: 'https://loremflickr.com/400/400/tarantula',
    description: '捕鸟蛛这几天一直蜷缩着腿，给水也不喝，是不是要脱皮？',
    author: '八脚怪',
    avatar: 'https://loremflickr.com/50/50/spider',
    likes: 80,
    timestamp: Date.now() - 20000,
    tags: ['其他', '蜘蛛', '脱水', '脱皮'],
    diagnosis: { condition: "脱水或脱皮姿态", severity: "low", summary: "蜷缩通常是缺水表现，也可能是脱皮前兆（若是仰躺则是脱皮）。", treatment_steps: ["立即将嘴部放入水盆补水。", "提高环境湿度。", "静养观察。"], similar_cases: []}
  },
  {
    id: 'other-9',
    title: '蜜袋鼯自残咬尾巴',
    imageUri: 'https://loremflickr.com/400/400/sugarglider',
    description: '小蜜把自己尾巴毛拔光了，还咬出血了，特别狂躁。',
    author: '飞鼠',
    avatar: 'https://loremflickr.com/50/50/glider',
    likes: 140,
    timestamp: Date.now() - 40000,
    tags: ['其他', '蜜袋鼯', '自残', '抑郁'],
    diagnosis: { condition: "自残行为 (Self-Mutilation)", severity: "high", summary: "孤独、压力或疼痛（如泌尿感染）导致。", treatment_steps: ["伊丽莎白圈防止继续伤害。", "增加同伴或陪伴时间。", "就医检查是否有身体疼痛。"], similar_cases: []}
  },
  {
    id: 'other-10',
    title: '刺猬掉刺，皮肤有皮屑',
    imageUri: 'https://loremflickr.com/400/400/hedgehog',
    description: '刺掉得很厉害，背上有很多白色的皮屑，一直在挠痒痒。',
    author: '刺头',
    avatar: 'https://loremflickr.com/50/50/hedgie',
    likes: 110,
    timestamp: Date.now() - 70000,
    tags: ['其他', '刺猬', '螨虫', '皮肤病'],
    diagnosis: { condition: "疥螨感染", severity: "medium", summary: "刺猬常见寄生虫，会导致掉刺和剧痒。", treatment_steps: ["使用大宠爱滴剂驱虫。", "环境消毒。", "补充维生素。"], similar_cases: []}
  }
];
