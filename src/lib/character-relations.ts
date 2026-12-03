/**
 * Who each friend gets along with, clashes with, and learns from: always a friend from another
 * house, so the page leads visitors across the houses. Pairs and opposites go both ways; the
 * "blind spot" flips thinking about facts and thinking about possibilities (N and S).
 * The sentences are written about the other friend, from this friend's side.
 */
export type RelationKind = "pair" | "enemy" | "blindspot";

export type Relation = { type: string; why: string; whyEn: string };

export const relationLabels: Record<RelationKind, { title: string; titleEn: string }> = {
  pair: { title: "คู่ที่เข้ากันที่สุด", titleEn: "Best match" },
  enemy: { title: "คู่ปรับตัวป่วน", titleEn: "Playful opposite" },
  blindspot: { title: "คนที่เห็นสิ่งที่เรามองข้าม", titleEn: "Sees what we miss" },
};

export const relations: Record<string, Record<RelationKind, Relation>> = {
  INTJ: {
    pair: {
      type: "ENFP",
      why: "ไอเดียสดๆ ของ Penny ทำให้แผนของ Caine มีสีสัน ส่วน Caine ช่วยพาไอเดียเหล่านั้นไปถึงปลายทาง",
      whyEn:
        "Penny's fresh ideas give Caine's plans colour, and Caine helps those ideas reach the finish line.",
    },
    enemy: {
      type: "ESFP",
      why: "Hanni ชวนออกไปเดี๋ยวนี้เลย ขณะที่ Caine ยังวางแผนอยู่ในหัว สองคนจึงมักเดินคนละจังหวะ",
      whyEn:
        "Hanni wants to head out right now while Caine is still planning, so the two often move to different beats.",
    },
    blindspot: {
      type: "ISTJ",
      why: "Henry คิดเป็นระบบเหมือน Caine แต่เริ่มจากสิ่งที่เกิดขึ้นจริง ช่วยเตือนว่าแผนสวยๆ ต้องเหยียบพื้นก่อน",
      whyEn:
        "Henry thinks in systems like Caine but starts from what really happens, a reminder that a good plan needs its feet on the ground.",
    },
  },
  INTP: {
    pair: {
      type: "ENFJ",
      why: "Alfred ฟังคำถามแปลกๆ ของ Mavis อย่างตั้งใจ และชวนให้ความคิดเหล่านั้นได้ออกไปเจอผู้คน",
      whyEn:
        "Alfred listens closely to Mavis's odd questions and helps those thoughts go out and meet people.",
    },
    enemy: {
      type: "ESFJ",
      why: "Julian อยากให้ทุกคนมานั่งล้อมโต๊ะกัน ส่วน Mavis อยากนั่งคิดคนเดียวอีกสักพัก",
      whyEn:
        "Julian wants everyone around the table, while Mavis wants to think alone a little longer.",
    },
    blindspot: {
      type: "ISTP",
      why: "Jax สงสัยเหมือน Mavis แต่ชอบลองจับของจริงก่อน ช่วยให้ทฤษฎีได้ลงมือสักที",
      whyEn:
        "Jax is as curious as Mavis but likes to get hands on first, which finally puts theories to work.",
    },
  },
  ENTJ: {
    pair: {
      type: "INFP",
      why: "Kumo ช่วยให้ Conrad ช้าลงพอจะเห็นหัวใจของเรื่อง และ Conrad ช่วยให้ความฝันของ Kumo เกิดขึ้นจริง",
      whyEn:
        "Kumo helps Conrad slow down enough to see the heart of things, and Conrad helps Kumo's dreams come true.",
    },
    enemy: {
      type: "ISFP",
      why: "Wendy ไม่ชอบถูกเร่ง ส่วน Conrad พร้อมออกตัวเสมอ ทั้งคู่เลยมักรอกันคนละแบบ",
      whyEn:
        "Wendy hates being rushed and Conrad is always ready to go, so each ends up waiting for the other in their own way.",
    },
    blindspot: {
      type: "ESTJ",
      why: "Aalto มุ่งเป้าเหมือน Conrad แต่ดูของที่มีอยู่ตรงหน้าก่อน ช่วยให้ทีมไม่ลืมเรื่องรายละเอียด",
      whyEn:
        "Aalto aims high like Conrad but looks at what is right in front of them first, so the team never forgets the details.",
    },
  },
  ENTP: {
    pair: {
      type: "INFJ",
      why: "Luna ฟังไอเดียพุ่งชนของ Felix แล้วหาความหมายที่ซ่อนอยู่ ส่วน Felix ทำให้ Luna ได้หัวเราะ",
      whyEn:
        "Luna listens to Felix's rush of ideas and finds the meaning hidden in them, while Felix makes Luna laugh.",
    },
    enemy: {
      type: "ISFJ",
      why: "Charlotte ชอบความสม่ำเสมอ ส่วน Felix เปลี่ยนแผนทุกครึ่งชั่วโมง สองคนจึงปรับเข้าหากันนิดหน่อย",
      whyEn:
        "Charlotte loves things steady while Felix changes plans every half hour, so both have to bend a little.",
    },
    blindspot: {
      type: "ESTP",
      why: "Axel ชอบถกแถลงเหมือน Felix แต่ตัดสินจากสิ่งที่เห็นตรงหน้า ช่วยดึงไอเดียลงมาเป็นการลงมือ",
      whyEn:
        "Axel loves a good debate like Felix but judges by what is in front of him, pulling ideas down into action.",
    },
  },
  INFJ: {
    pair: {
      type: "ENTP",
      why: "Felix ทำให้โลกของ Luna ไม่เงียบเกินไป และ Luna ทำให้ความเก่งของ Felix มีทิศทาง",
      whyEn:
        "Felix keeps Luna's world from getting too quiet, and Luna gives Felix's talents a direction.",
    },
    enemy: {
      type: "ESTP",
      why: "Axel พร้อมลุยก่อนคิด ส่วน Luna ขอเวลาซึมซับก่อน สองคนจึงมักเข้าใจกันช้ากว่าที่คิด",
      whyEn:
        "Axel charges in before thinking while Luna needs time to take things in, so they understand each other more slowly than expected.",
    },
    blindspot: {
      type: "ISFJ",
      why: "Charlotte ใส่ใจคนเหมือน Luna แต่สังเกตจากรายละเอียดจริงๆ ช่วยเตือนให้ดูข้อเท็จจริงด้วย",
      whyEn:
        "Charlotte cares about people like Luna but notices through real details, a reminder to check the facts too.",
    },
  },
  INFP: {
    pair: {
      type: "ENTJ",
      why: "Conrad เห็นค่าของความฝันที่ Kumo ถือไว้ และกล้าพาไปลงมือจนเกิดขึ้นจริง",
      whyEn:
        "Conrad sees the worth of the dreams Kumo holds and dares to turn them into something real.",
    },
    enemy: {
      type: "ESTJ",
      why: "Aalto ชอบทำตามระบบ ส่วน Kumo ทำตามความรู้สึก ทั้งคู่ต้องใจเย็นกับกันและกัน",
      whyEn:
        "Aalto likes to follow the system and Kumo follows feelings, so both need patience with each other.",
    },
    blindspot: {
      type: "ISFP",
      why: "Wendy อ่อนโยนเหมือน Kumo แต่ชื่นชมสิ่งที่อยู่ตรงหน้า ช่วยให้ Kumo กลับมาอยู่กับปัจจุบัน",
      whyEn:
        "Wendy is as gentle as Kumo but delights in what is right here, helping Kumo come back to the present.",
    },
  },
  ENFJ: {
    pair: {
      type: "INTP",
      why: "Mavis ให้มุมคิดแปลกใหม่ที่ Alfred ชอบฟัง และ Alfred ช่วยให้ Mavis กล้าเล่าความคิดออกมา",
      whyEn:
        "Mavis offers fresh angles that Alfred loves to hear, and Alfred gives Mavis the courage to share them.",
    },
    enemy: {
      type: "ISTP",
      why: "Jax ชอบอยู่เงียบๆ และลงมือเอง ส่วน Alfred อยากชวนทุกคนมาร่วมวง จังหวะเลยไม่ค่อยตรงกัน",
      whyEn:
        "Jax likes to stay quiet and do things alone, while Alfred wants everyone to join in, so their rhythms rarely match.",
    },
    blindspot: {
      type: "ESFJ",
      why: "Julian ใส่ใจคนเหมือน Alfred แต่ดูแลที่เรื่องเล็กๆ ตรงหน้า ช่วยเตือนว่าความอบอุ่นอยู่ในรายละเอียด",
      whyEn:
        "Julian cares about people like Alfred but looks after the small things at hand, a reminder that warmth lives in the details.",
    },
  },
  ENFP: {
    pair: {
      type: "INTJ",
      why: "Caine ฟังไอเดียกระจัดกระจายของ Penny แล้วจัดให้เป็นเส้นทาง ส่วน Penny ทำให้ Caine ยิ้มบ่อยขึ้น",
      whyEn:
        "Caine listens to Penny's scattered ideas and turns them into a path, and Penny makes Caine smile more often.",
    },
    enemy: {
      type: "ISTJ",
      why: "Henry ชอบทำตามขั้นตอน ส่วน Penny ชอบเปลี่ยนเส้นทางกลางทาง สองคนจึงต้องคุยกันก่อนออกเดินทาง",
      whyEn:
        "Henry likes to follow the steps while Penny likes to change course halfway, so they need to talk before setting off.",
    },
    blindspot: {
      type: "ESFP",
      why: "Hanni สนุกกับปัจจุบันเหมือน Penny แต่ไม่ต้องมีแผนใหญ่ ช่วยให้ Penny เพลิดเพลินกับเรื่องตรงหน้า",
      whyEn:
        "Hanni enjoys the moment like Penny but needs no big plan, helping Penny enjoy what is right in front of her.",
    },
  },
  ISTJ: {
    pair: {
      type: "ESFP",
      why: "Hanni ทำให้วันเรียบๆ ของ Henry มีเสียงหัวเราะ ส่วน Henry เป็นที่พึ่งที่ Hanni ไว้ใจได้",
      whyEn:
        "Hanni brings laughter to Henry's quiet days, and Henry is someone Hanni can always count on.",
    },
    enemy: {
      type: "ENFP",
      why: "Penny เปลี่ยนแผนได้ทุกนาที ส่วน Henry อยากรู้ล่วงหน้า สองคนจึงมักต้องตกลงกันก่อน",
      whyEn:
        "Penny can change plans any minute while Henry wants to know ahead, so they usually have to agree first.",
    },
    blindspot: {
      type: "INTJ",
      why: "Caine เป็นระบบเหมือน Henry แต่มองไกลกว่าสิ่งที่มี ช่วยให้ Henry เห็นความเป็นไปได้ใหม่ๆ",
      whyEn:
        "Caine is as systematic as Henry but looks beyond what exists, helping Henry see new possibilities.",
    },
  },
  ISFJ: {
    pair: {
      type: "ESTP",
      why: "Axel ชวน Charlotte ออกไปลองของใหม่ และ Charlotte คอยดูแลให้ทุกการผจญภัยกลับบ้านอย่างปลอดภัย",
      whyEn:
        "Axel takes Charlotte out to try new things, and Charlotte makes sure every adventure gets home safely.",
    },
    enemy: {
      type: "ENTP",
      why: "Felix เปลี่ยนใจเร็วจน Charlotte ตามไม่ทัน แต่เขาก็ทำให้วันธรรมดามีเรื่องให้เล่า",
      whyEn:
        "Felix changes his mind so fast that Charlotte cannot keep up, but he gives ordinary days stories worth telling.",
    },
    blindspot: {
      type: "INFJ",
      why: "Luna ใส่ใจเหมือน Charlotte แต่มองหาความหมายเบื้องหลัง ช่วยให้เห็นภาพใหญ่ของความหวังดี",
      whyEn:
        "Luna cares like Charlotte but looks for the meaning behind things, helping Charlotte see the bigger picture of kindness.",
    },
  },
  ESTJ: {
    pair: {
      type: "ISFP",
      why: "Wendy ช่วยให้ Aalto เห็นความงามระหว่างทางที่ทำงานหนัก และ Aalto ทำให้ผลงานของ Wendy ได้ไปถึงคน",
      whyEn:
        "Wendy helps Aalto see the beauty along a hard-working road, and Aalto helps Wendy's work reach people.",
    },
    enemy: {
      type: "INFP",
      why: "Kumo เดินตามความรู้สึก ส่วน Aalto เดินตามตาราง สองคนเลยต้องหาจุดกึ่งกลาง",
      whyEn:
        "Kumo follows feelings and Aalto follows the schedule, so the two have to find a middle ground.",
    },
    blindspot: {
      type: "ENTJ",
      why: "Conrad ตั้งเป้าเหมือน Aalto แต่มองไปที่อนาคต ช่วยให้ Aalto เห็นว่าระบบวันนี้ไปต่อได้อีก",
      whyEn:
        "Conrad sets goals like Aalto but looks to the future, showing Aalto that today's system can go further.",
    },
  },
  ESFJ: {
    pair: {
      type: "ISTP",
      why: "Jax ไม่พูดมากแต่ช่วยลงมือจริง ส่วน Julian ทำให้ Jax รู้สึกว่ามีที่ให้กลับไป",
      whyEn:
        "Jax doesn't say much but really pitches in, and Julian makes Jax feel there is a place to come back to.",
    },
    enemy: {
      type: "INTP",
      why: "Mavis ชอบหายไปคิดคนเดียว ส่วน Julian อยากให้ทุกคนอยู่ด้วยกัน แต่ขอเวลาให้กันได้",
      whyEn:
        "Mavis likes to disappear and think alone while Julian wants everyone together, but they can give each other time.",
    },
    blindspot: {
      type: "ENFJ",
      why: "Alfred อบอุ่นเหมือน Julian แต่มองถึงศักยภาพของคน ช่วยให้ความใส่ใจมีทิศทางไปข้างหน้า",
      whyEn:
        "Alfred is as warm as Julian but sees what people could become, giving that care a direction forward.",
    },
  },
  ISTP: {
    pair: {
      type: "ESFJ",
      why: "Julian ใส่ใจแม้ Jax ไม่ได้ขอ และ Jax ช่วยลงมือแก้ปัญหาให้ Julian ได้ทันที",
      whyEn:
        "Julian cares even when Jax hasn't asked, and Jax jumps in to fix Julian's problems straight away.",
    },
    enemy: {
      type: "ENFJ",
      why: "Alfred ชอบชวนทุกคนมาร่วมวง ส่วน Jax ชอบหาทางของตัวเอง ทั้งคู่ต้องเว้นที่ให้กัน",
      whyEn:
        "Alfred loves inviting everyone in, while Jax likes to find his own way, so both need to leave each other room.",
    },
    blindspot: {
      type: "INTP",
      why: "Mavis ชอบลองเหมือน Jax แต่ลองในหัวก่อน ช่วยให้ Jax เห็นว่าคำถามที่ดีมีค่าไม่แพ้คำตอบ",
      whyEn:
        "Mavis loves experimenting like Jax but tries things in her head first, showing Jax that good questions are worth as much as answers.",
    },
  },
  ISFP: {
    pair: {
      type: "ESTJ",
      why: "Aalto ช่วยจัดเรื่องยุ่งๆ ให้ Wendy มีเวลาเก็บความงาม และ Wendy ช่วยให้ Aalto ช้าลงเพื่อมองรอบตัว",
      whyEn:
        "Aalto sorts out the messy things so Wendy has time to collect beauty, and Wendy helps Aalto slow down and look around.",
    },
    enemy: {
      type: "ENTJ",
      why: "Conrad เร่งไปข้างหน้าเสมอ ส่วน Wendy อยากอยู่กับช่วงเวลานี้ให้นานขึ้นอีกหน่อย",
      whyEn:
        "Conrad always rushes ahead, while Wendy wants to stay in this moment a little longer.",
    },
    blindspot: {
      type: "INFP",
      why: "Kumo อ่อนโยนเหมือน Wendy แต่มองความหมายที่ซ่อนอยู่ ช่วยให้ช่วงเวลาเล็กๆ ถูกขยายเป็นเรื่องราว",
      whyEn:
        "Kumo is as gentle as Wendy but looks for hidden meaning, helping small moments grow into stories.",
    },
  },
  ESTP: {
    pair: {
      type: "ISFJ",
      why: "Charlotte เป็นเหมือนฐานที่อบอุ่นให้ Axel กลับมา และ Axel พา Charlotte ออกไปเจอสิ่งใหม่",
      whyEn:
        "Charlotte is like a warm home base for Axel to come back to, and Axel takes Charlotte out to meet new things.",
    },
    enemy: {
      type: "INFJ",
      why: "Luna ขอคิดก่อนเสมอ ส่วน Axel อยากลองเลย แต่ถ้าฟังกันก็จะได้ทั้งสองมุม",
      whyEn:
        "Luna always wants to think first while Axel wants to try right away, but if they listen to each other they get both views.",
    },
    blindspot: {
      type: "ENTP",
      why: "Felix ลองเก่งเหมือน Axel แต่ลองในความคิดด้วย ช่วยให้ Axel เห็นเส้นทางที่ยังไม่ได้ไป",
      whyEn:
        "Felix is as good at trying things as Axel but also tries them in his head, showing Axel paths not yet taken.",
    },
  },
  ESFP: {
    pair: {
      type: "ISTJ",
      why: "Henry เป็นคนที่ Hanni วางใจได้ และ Hanni ทำให้ Henry กล้าสนุกกับวันธรรมดา",
      whyEn:
        "Henry is someone Hanni can rely on, and Hanni gives Henry the courage to enjoy ordinary days.",
    },
    enemy: {
      type: "INTJ",
      why: "Caine ชอบวางแผนล่วงหน้า ส่วน Hanni อยู่กับตอนนี้ แต่ถ้าลองหัวเราะด้วยกัน Caine ก็ผ่อนคลายได้",
      whyEn:
        "Caine likes to plan ahead while Hanni lives in the now, but when they laugh together Caine can relax.",
    },
    blindspot: {
      type: "ENFP",
      why: "Penny สนุกกับตอนนี้เหมือน Hanni แต่มองเห็นความเป็นไปได้ข้างหน้าด้วย ช่วยให้ความสุขต่อยอดได้",
      whyEn:
        "Penny enjoys the now like Hanni but also sees the possibilities ahead, helping that happiness grow.",
    },
  },
};
