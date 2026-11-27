/**
 * Who each friend gets along with, clashes with, and learns from: always a friend from another
 * house, so the page leads visitors across the houses. Pairs and opposites go both ways; the
 * "blind spot" flips thinking about facts and thinking about possibilities (N and S).
 * The sentences are written about the other friend, from this friend's side.
 */
export type RelationKind = "pair" | "enemy" | "blindspot";

export type Relation = { type: string; why: string };

export const relationLabels: Record<RelationKind, { title: string }> = {
  pair: { title: "คู่ที่เข้ากันที่สุด" },
  enemy: { title: "คู่ปรับตัวป่วน" },
  blindspot: { title: "คนที่เห็นสิ่งที่เรามองข้าม" },
};

export const relations: Record<string, Record<RelationKind, Relation>> = {
  INTJ: {
    pair: {
      type: "ENFP",
      why: "ไอเดียสดๆ ของ Penny ทำให้แผนของ Caine มีสีสัน ส่วน Caine ช่วยพาไอเดียเหล่านั้นไปถึงปลายทาง",
    },
    enemy: {
      type: "ESFP",
      why: "Hanni ชวนออกไปเดี๋ยวนี้เลย ขณะที่ Caine ยังวางแผนอยู่ในหัว สองคนจึงมักเดินคนละจังหวะ",
    },
    blindspot: {
      type: "ISTJ",
      why: "Henry คิดเป็นระบบเหมือน Caine แต่เริ่มจากสิ่งที่เกิดขึ้นจริง ช่วยเตือนว่าแผนสวยๆ ต้องเหยียบพื้นก่อน",
    },
  },
  INTP: {
    pair: {
      type: "ENFJ",
      why: "Alfred ฟังคำถามแปลกๆ ของ Mavis อย่างตั้งใจ และชวนให้ความคิดเหล่านั้นได้ออกไปเจอผู้คน",
    },
    enemy: {
      type: "ESFJ",
      why: "Julian อยากให้ทุกคนมานั่งล้อมโต๊ะกัน ส่วน Mavis อยากนั่งคิดคนเดียวอีกสักพัก",
    },
    blindspot: {
      type: "ISTP",
      why: "Jax สงสัยเหมือน Mavis แต่ชอบลองจับของจริงก่อน ช่วยให้ทฤษฎีได้ลงมือสักที",
    },
  },
  ENTJ: {
    pair: {
      type: "INFP",
      why: "Kumo ช่วยให้ Conrad ช้าลงพอจะเห็นหัวใจของเรื่อง และ Conrad ช่วยให้ความฝันของ Kumo เกิดขึ้นจริง",
    },
    enemy: {
      type: "ISFP",
      why: "Wendy ไม่ชอบถูกเร่ง ส่วน Conrad พร้อมออกตัวเสมอ ทั้งคู่เลยมักรอกันคนละแบบ",
    },
    blindspot: {
      type: "ESTJ",
      why: "Aalto มุ่งเป้าเหมือน Conrad แต่ดูของที่มีอยู่ตรงหน้าก่อน ช่วยให้ทีมไม่ลืมเรื่องรายละเอียด",
    },
  },
  ENTP: {
    pair: {
      type: "INFJ",
      why: "Luna ฟังไอเดียพุ่งชนของ Felix แล้วหาความหมายที่ซ่อนอยู่ ส่วน Felix ทำให้ Luna ได้หัวเราะ",
    },
    enemy: {
      type: "ISFJ",
      why: "Charlotte ชอบความสม่ำเสมอ ส่วน Felix เปลี่ยนแผนทุกครึ่งชั่วโมง สองคนจึงปรับเข้าหากันนิดหน่อย",
    },
    blindspot: {
      type: "ESTP",
      why: "Axel ชอบถกแถลงเหมือน Felix แต่ตัดสินจากสิ่งที่เห็นตรงหน้า ช่วยดึงไอเดียลงมาเป็นการลงมือ",
    },
  },
  INFJ: {
    pair: {
      type: "ENTP",
      why: "Felix ทำให้โลกของ Luna ไม่เงียบเกินไป และ Luna ทำให้ความเก่งของ Felix มีทิศทาง",
    },
    enemy: {
      type: "ESTP",
      why: "Axel พร้อมลุยก่อนคิด ส่วน Luna ขอเวลาซึมซับก่อน สองคนจึงมักเข้าใจกันช้ากว่าที่คิด",
    },
    blindspot: {
      type: "ISFJ",
      why: "Charlotte ใส่ใจคนเหมือน Luna แต่สังเกตจากรายละเอียดจริงๆ ช่วยเตือนให้ดูข้อเท็จจริงด้วย",
    },
  },
  INFP: {
    pair: {
      type: "ENTJ",
      why: "Conrad เห็นค่าของความฝันที่ Kumo ถือไว้ และกล้าพาไปลงมือจนเกิดขึ้นจริง",
    },
    enemy: {
      type: "ESTJ",
      why: "Aalto ชอบทำตามระบบ ส่วน Kumo ทำตามความรู้สึก ทั้งคู่ต้องใจเย็นกับกันและกัน",
    },
    blindspot: {
      type: "ISFP",
      why: "Wendy อ่อนโยนเหมือน Kumo แต่ชื่นชมสิ่งที่อยู่ตรงหน้า ช่วยให้ Kumo กลับมาอยู่กับปัจจุบัน",
    },
  },
  ENFJ: {
    pair: {
      type: "INTP",
      why: "Mavis ให้มุมคิดแปลกใหม่ที่ Alfred ชอบฟัง และ Alfred ช่วยให้ Mavis กล้าเล่าความคิดออกมา",
    },
    enemy: {
      type: "ISTP",
      why: "Jax ชอบอยู่เงียบๆ และลงมือเอง ส่วน Alfred อยากชวนทุกคนมาร่วมวง จังหวะเลยไม่ค่อยตรงกัน",
    },
    blindspot: {
      type: "ESFJ",
      why: "Julian ใส่ใจคนเหมือน Alfred แต่ดูแลที่เรื่องเล็กๆ ตรงหน้า ช่วยเตือนว่าความอบอุ่นอยู่ในรายละเอียด",
    },
  },
  ENFP: {
    pair: {
      type: "INTJ",
      why: "Caine ฟังไอเดียกระจัดกระจายของ Penny แล้วจัดให้เป็นเส้นทาง ส่วน Penny ทำให้ Caine ยิ้มบ่อยขึ้น",
    },
    enemy: {
      type: "ISTJ",
      why: "Henry ชอบทำตามขั้นตอน ส่วน Penny ชอบเปลี่ยนเส้นทางกลางทาง สองคนจึงต้องคุยกันก่อนออกเดินทาง",
    },
    blindspot: {
      type: "ESFP",
      why: "Hanni สนุกกับปัจจุบันเหมือน Penny แต่ไม่ต้องมีแผนใหญ่ ช่วยให้ Penny เพลิดเพลินกับเรื่องตรงหน้า",
    },
  },
  ISTJ: {
    pair: {
      type: "ESFP",
      why: "Hanni ทำให้วันเรียบๆ ของ Henry มีเสียงหัวเราะ ส่วน Henry เป็นที่พึ่งที่ Hanni ไว้ใจได้",
    },
    enemy: {
      type: "ENFP",
      why: "Penny เปลี่ยนแผนได้ทุกนาที ส่วน Henry อยากรู้ล่วงหน้า สองคนจึงมักต้องตกลงกันก่อน",
    },
    blindspot: {
      type: "INTJ",
      why: "Caine เป็นระบบเหมือน Henry แต่มองไกลกว่าสิ่งที่มี ช่วยให้ Henry เห็นความเป็นไปได้ใหม่ๆ",
    },
  },
  ISFJ: {
    pair: {
      type: "ESTP",
      why: "Axel ชวน Charlotte ออกไปลองของใหม่ และ Charlotte คอยดูแลให้ทุกการผจญภัยกลับบ้านอย่างปลอดภัย",
    },
    enemy: {
      type: "ENTP",
      why: "Felix เปลี่ยนใจเร็วจน Charlotte ตามไม่ทัน แต่เขาก็ทำให้วันธรรมดามีเรื่องให้เล่า",
    },
    blindspot: {
      type: "INFJ",
      why: "Luna ใส่ใจเหมือน Charlotte แต่มองหาความหมายเบื้องหลัง ช่วยให้เห็นภาพใหญ่ของความหวังดี",
    },
  },
  ESTJ: {
    pair: {
      type: "ISFP",
      why: "Wendy ช่วยให้ Aalto เห็นความงามระหว่างทางที่ทำงานหนัก และ Aalto ทำให้ผลงานของ Wendy ได้ไปถึงคน",
    },
    enemy: {
      type: "INFP",
      why: "Kumo เดินตามความรู้สึก ส่วน Aalto เดินตามตาราง สองคนเลยต้องหาจุดกึ่งกลาง",
    },
    blindspot: {
      type: "ENTJ",
      why: "Conrad ตั้งเป้าเหมือน Aalto แต่มองไปที่อนาคต ช่วยให้ Aalto เห็นว่าระบบวันนี้ไปต่อได้อีก",
    },
  },
  ESFJ: {
    pair: {
      type: "ISTP",
      why: "Jax ไม่พูดมากแต่ช่วยลงมือจริง ส่วน Julian ทำให้ Jax รู้สึกว่ามีที่ให้กลับไป",
    },
    enemy: {
      type: "INTP",
      why: "Mavis ชอบหายไปคิดคนเดียว ส่วน Julian อยากให้ทุกคนอยู่ด้วยกัน แต่ขอเวลาให้กันได้",
    },
    blindspot: {
      type: "ENFJ",
      why: "Alfred อบอุ่นเหมือน Julian แต่มองถึงศักยภาพของคน ช่วยให้ความใส่ใจมีทิศทางไปข้างหน้า",
    },
  },
  ISTP: {
    pair: {
      type: "ESFJ",
      why: "Julian ใส่ใจแม้ Jax ไม่ได้ขอ และ Jax ช่วยลงมือแก้ปัญหาให้ Julian ได้ทันที",
    },
    enemy: {
      type: "ENFJ",
      why: "Alfred ชอบชวนทุกคนมาร่วมวง ส่วน Jax ชอบหาทางของตัวเอง ทั้งคู่ต้องเว้นที่ให้กัน",
    },
    blindspot: {
      type: "INTP",
      why: "Mavis ชอบลองเหมือน Jax แต่ลองในหัวก่อน ช่วยให้ Jax เห็นว่าคำถามที่ดีมีค่าไม่แพ้คำตอบ",
    },
  },
  ISFP: {
    pair: {
      type: "ESTJ",
      why: "Aalto ช่วยจัดเรื่องยุ่งๆ ให้ Wendy มีเวลาเก็บความงาม และ Wendy ช่วยให้ Aalto ช้าลงเพื่อมองรอบตัว",
    },
    enemy: {
      type: "ENTJ",
      why: "Conrad เร่งไปข้างหน้าเสมอ ส่วน Wendy อยากอยู่กับช่วงเวลานี้ให้นานขึ้นอีกหน่อย",
    },
    blindspot: {
      type: "INFP",
      why: "Kumo อ่อนโยนเหมือน Wendy แต่มองความหมายที่ซ่อนอยู่ ช่วยให้ช่วงเวลาเล็กๆ ถูกขยายเป็นเรื่องราว",
    },
  },
  ESTP: {
    pair: {
      type: "ISFJ",
      why: "Charlotte เป็นเหมือนฐานที่อบอุ่นให้ Axel กลับมา และ Axel พา Charlotte ออกไปเจอสิ่งใหม่",
    },
    enemy: {
      type: "INFJ",
      why: "Luna ขอคิดก่อนเสมอ ส่วน Axel อยากลองเลย แต่ถ้าฟังกันก็จะได้ทั้งสองมุม",
    },
    blindspot: {
      type: "ENTP",
      why: "Felix ลองเก่งเหมือน Axel แต่ลองในความคิดด้วย ช่วยให้ Axel เห็นเส้นทางที่ยังไม่ได้ไป",
    },
  },
  ESFP: {
    pair: {
      type: "ISTJ",
      why: "Henry เป็นคนที่ Hanni วางใจได้ และ Hanni ทำให้ Henry กล้าสนุกกับวันธรรมดา",
    },
    enemy: {
      type: "INTJ",
      why: "Caine ชอบวางแผนล่วงหน้า ส่วน Hanni อยู่กับตอนนี้ แต่ถ้าลองหัวเราะด้วยกัน Caine ก็ผ่อนคลายได้",
    },
    blindspot: {
      type: "ENFP",
      why: "Penny สนุกกับตอนนี้เหมือน Hanni แต่มองเห็นความเป็นไปได้ข้างหน้าด้วย ช่วยให้ความสุขต่อยอดได้",
    },
  },
};
