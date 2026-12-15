export const LEVELS_META = [
  {
    lv: 1,
    tag: "HSK 1 · A1",
    name: "Nhập Môn Sống Sót",
    desc: "Chào hỏi, ăn uống, hỏi giá cơ bản",
    cardStart: 1,
    cardEnd: 834,
    stageStart: 1,
    stageEnd: 209
  },
  {
    lv: 2,
    tag: "HSK 2 · A2",
    name: "Giao Tiếp Phố Thị",
    desc: "Du lịch, chỉ đường, khám bệnh, đặt món",
    cardStart: 835,
    cardEnd: 1668,
    stageStart: 210,
    stageEnd: 417
  },
  {
    lv: 3,
    tag: "HSK 3 · B1",
    name: "Công Sở & Đời Sống",
    desc: "Họp hành, cảm xúc, tiết kiệm, kỹ năng",
    cardStart: 1669,
    cardEnd: 2502,
    stageStart: 418,
    stageEnd: 626
  },
  {
    lv: 4,
    tag: "HSK 4 · B2",
    name: "Thuyết Phục & Bản Lĩnh",
    desc: "Đàm phán, đầu tư, kiểm soát tâm lý",
    cardStart: 2503,
    cardEnd: 3336,
    stageStart: 627,
    stageEnd: 834
  },
  {
    lv: 5,
    tag: "HSK 5 · C1",
    name: "Thành Ngữ Thực Chiến",
    desc: "Tục ngữ thông dụng, mưu lược ứng xử",
    cardStart: 3337,
    cardEnd: 4170,
    stageStart: 835,
    stageEnd: 1043
  },
  {
    lv: 6,
    tag: "HSK 6 · C2",
    name: "Điển Tích & Thượng Thừa",
    desc: "Thành ngữ cổ điển, triết lý sâu sắc",
    cardStart: 4171,
    cardEnd: 5000,
    stageStart: 1044,
    stageEnd: 1250
  }
];

export function getLevelMeta(lv) {
  return LEVELS_META.find((item) => item.lv === lv) || LEVELS_META[0];
}
