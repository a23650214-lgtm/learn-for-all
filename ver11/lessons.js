// 옆자리 AI: 2~4주차 강의 자료와 1~4주차 TEST 문제 (AI 초안, 번역 검토 전)
window.LESSONS = {
 "1": {
  "video": "lecture.mp4",
  "test": [
   {
    "question": {
     "ko": "매출은 무엇일까요?",
     "en": "What are sales?",
     "vi": "Doanh thu là gì?"
    },
    "choices": [
     {
      "ko": "팔아서 받은 돈 전체",
      "en": "All the money received from selling",
      "vi": "Toàn bộ số tiền nhận được từ việc bán hàng"
     },
     {
      "ko": "쓴 돈을 빼고 남은 돈",
      "en": "The money left after spending",
      "vi": "Số tiền còn lại sau khi chi"
     },
     {
      "ko": "직원에게 준 돈",
      "en": "The money paid to staff",
      "vi": "Số tiền trả cho nhân viên"
     }
    ],
    "answer": 1,
    "why": {
     "ko": "매출은 팔아서 받은 돈을 모두 더한 거예요. 쓴 돈은 아직 빼지 않았어요.",
     "en": "Sales are all the money received from selling. What was spent has not been taken away yet.",
     "vi": "Doanh thu là tổng số tiền bán được, chưa trừ tiền đã chi."
    },
    "replaySentence": 2
   },
   {
    "question": {
     "ko": "매출이 오르면 남는 돈도 반드시 늘어날까요?",
     "en": "If sales go up, does the money left always go up too?",
     "vi": "Doanh thu tăng thì tiền còn lại có chắc chắn tăng không?"
    },
    "choices": [
     {
      "ko": "네, 반드시 늘어나요",
      "en": "Yes, always",
      "vi": "Có, chắc chắn tăng"
     },
     {
      "ko": "아니요, 쓴 돈도 같이 늘 수 있어요",
      "en": "No, spending can go up too",
      "vi": "Không, tiền chi ra cũng có thể tăng"
     },
     {
      "ko": "매출과 남는 돈은 같은 말이에요",
      "en": "Sales and money left are the same thing",
      "vi": "Doanh thu và tiền còn lại là một"
     }
    ],
    "answer": 2,
    "why": {
     "ko": "재료비와 인건비도 함께 늘 수 있어요. 그래서 남는 돈이 꼭 늘지는 않아요.",
     "en": "Costs for ingredients and wages can grow too, so the money left does not always grow.",
     "vi": "Tiền nguyên liệu và nhân công cũng có thể tăng, nên tiền còn lại không phải lúc nào cũng tăng."
    },
    "replaySentence": 7
   },
   {
    "question": {
     "ko": "손님은 무엇이 불편하다고 했나요?",
     "en": "What did the customer find uncomfortable?",
     "vi": "Khách hàng thấy bất tiện điều gì?"
    },
    "choices": [
     {
      "ko": "커피 맛",
      "en": "The taste of the coffee",
      "vi": "Vị cà phê"
     },
     {
      "ko": "비싼 가격",
      "en": "The high price",
      "vi": "Giá đắt"
     },
     {
      "ko": "오래 기다린 것",
      "en": "The long wait",
      "vi": "Phải chờ lâu"
     }
    ],
    "answer": 3,
    "why": {
     "ko": "손님은 주문하고 20분을 기다렸다고 했어요.",
     "en": "The customer said they waited 20 minutes after ordering.",
     "vi": "Khách nói đã chờ 20 phút sau khi gọi món."
    },
    "replaySentence": 9
   }
  ]
 },
 "2": {
  "video": "lecture2.mp4",
  "duration": 41.12,
  "title": {
   "ko": "남는 돈 계산하기",
   "en": "Calculating What Is Left",
   "vi": "Tính số tiền còn lại"
  },
  "screens": {
   "title": {
    "type": "text",
    "describe": {
     "ko": "제목 화면이에요. “남는 돈 계산하기”라고 적혀 있어요.",
     "en": "This is the title screen. It says “Calculating What Is Left”.",
     "vi": "Đây là màn hình tiêu đề. Trên đó ghi “Tính số tiền còn lại”."
    },
    "lines": [
     "남는 돈 계산하기"
    ]
   },
   "mar": {
    "type": "formula",
    "heading": "3월",
    "rows": [
     [
      "매출",
      "100만 원"
     ],
     [
      "− 재료비",
      "30만 원"
     ],
     [
      "− 인건비",
      "40만 원"
     ]
    ],
    "result": [
     "남는 돈",
     "30만 원"
    ],
    "describe": {
     "ko": "3월 계산이에요. 매출 100만 원에서 재료비 30만 원과 인건비 40만 원을 빼면 30만 원이 남아요.",
     "en": "This is the calculation for March. Take 300,000 won for ingredients and 400,000 won for wages away from 1 million won in sales, and 300,000 won is left.",
     "vi": "Đây là phép tính của tháng 3. Lấy doanh thu 1 triệu won trừ 300 nghìn won tiền nguyên liệu và 400 nghìn won tiền nhân công thì còn lại 300 nghìn won."
    }
   },
   "jun": {
    "type": "formula",
    "heading": "6월",
    "rows": [
     [
      "매출",
      "300만 원"
     ],
     [
      "− 재료비",
      "120만 원"
     ],
     [
      "− 인건비",
      "150만 원"
     ]
    ],
    "result": [
     "남는 돈",
     "30만 원"
    ],
    "describe": {
     "ko": "6월 계산이에요. 매출 300만 원에서 재료비 120만 원과 인건비 150만 원을 빼면 30만 원이 남아요.",
     "en": "This is the calculation for June. Take 1.2 million won for ingredients and 1.5 million won for wages away from 3 million won in sales, and 300,000 won is left.",
     "vi": "Đây là phép tính của tháng 6. Lấy doanh thu 3 triệu won trừ 1,2 triệu won tiền nguyên liệu và 1,5 triệu won tiền nhân công thì còn lại 300 nghìn won."
    }
   },
   "cmp": {
    "type": "table",
    "heading": "두 달 비교",
    "head": [
     "",
     "3월",
     "6월"
    ],
    "rows": [
     [
      "매출",
      "100만 원",
      "300만 원"
     ],
     [
      "나간 돈",
      "70만 원",
      "270만 원"
     ],
     [
      "남는 돈",
      "30만 원",
      "30만 원"
     ]
    ],
    "describe": {
     "ko": "두 달을 비교한 표예요. 매출은 100만 원에서 300만 원이 됐어요. 나간 돈은 70만 원에서 270만 원이 됐어요. 남는 돈은 두 달 모두 30만 원이에요.",
     "en": "This table compares the two months. Sales went from 1 million to 3 million won. Money spent went from 700,000 to 2.7 million won. What is left is 300,000 won in both months.",
     "vi": "Đây là bảng so sánh hai tháng. Doanh thu tăng từ 1 triệu lên 3 triệu won. Tiền chi ra tăng từ 700 nghìn lên 2,7 triệu won. Số tiền còn lại của cả hai tháng đều là 300 nghìn won."
    }
   },
   "sum": {
    "type": "text",
    "lines": [
     "남는 돈",
     "= 매출 − 나간 돈"
    ],
    "describe": {
     "ko": "정리 화면이에요. “남는 돈은 매출 빼기 나간 돈”이라고 적혀 있어요.",
     "en": "This is the summary screen. It says “What is left = sales minus money spent”.",
     "vi": "Đây là màn hình tóm tắt. Trên đó ghi “Tiền còn lại = doanh thu trừ tiền chi ra”."
    }
   }
  },
  "sentences": [
   {
    "n": 1,
    "screen": "title",
    "start": 1.0,
    "end": 7.03,
    "text": {
     "ko": "안녕하세요, 지난 시간에는 매출이 올라도 남는 돈이 늘었다고 할 수 없다고 배웠습니다.",
     "en": "Hello. Last time, we learned that even if sales go up, we cannot say that the money left has grown.",
     "vi": "Xin chào các bạn. Buổi trước, chúng ta đã học rằng dù doanh thu tăng thì cũng không thể nói số tiền còn lại đã tăng."
    },
    "easy": {
     "ko": "지난 시간에 배운 거예요. 많이 팔아도 남는 돈은 안 늘 수 있어요.",
     "en": "This is what we learned last time. Selling a lot does not always mean more money is left.",
     "vi": "Đây là điều đã học buổi trước. Bán được nhiều chưa chắc còn lại nhiều tiền hơn."
    }
   },
   {
    "n": 2,
    "screen": "title",
    "start": 7.93,
    "end": 10.69,
    "text": {
     "ko": "오늘은 정말 그런지 직접 계산해 보겠습니다.",
     "en": "Today we will calculate it ourselves to see if that is really true.",
     "vi": "Hôm nay chúng ta sẽ tự tính xem điều đó có đúng không."
    },
    "easy": {
     "ko": "오늘은 숫자로 직접 확인해 봐요.",
     "en": "Today we check it with numbers.",
     "vi": "Hôm nay chúng ta kiểm tra bằng con số."
    }
   },
   {
    "n": 3,
    "screen": "mar",
    "start": 12.29,
    "end": 16.62,
    "text": {
     "ko": "3월부터 볼까요? 여기서 이거랑 이걸 빼면 이만큼 남죠?",
     "en": "Shall we start with March? If you take this and this away here, this much is left, right?",
     "vi": "Chúng ta bắt đầu từ tháng 3 nhé? Ở đây, trừ cái này và cái này đi thì còn lại chừng này, đúng không?"
    },
    "easy": {
     "ko": "판 돈 100만 원에서 재료비 30만 원과 직원 월급 40만 원을 빼요. 그러면 30만 원이 남아요.",
     "en": "Start with 1 million won from sales. Take away 300,000 won for ingredients and 400,000 won for staff pay. 300,000 won is left.",
     "vi": "Lấy 1 triệu won tiền bán hàng, trừ 300 nghìn won nguyên liệu và 400 nghìn won lương nhân viên. Còn lại 300 nghìn won."
    },
    "autoDescribe": {
     "ko": "3월 계산이에요. 매출 100만 원에서 재료비 30만 원과 인건비 40만 원을 빼면 30만 원이 남아요.",
     "en": "This is the calculation for March. Take 300,000 won for ingredients and 400,000 won for wages away from 1 million won in sales, and 300,000 won is left.",
     "vi": "Đây là phép tính của tháng 3. Lấy doanh thu 1 triệu won trừ 300 nghìn won tiền nguyên liệu và 400 nghìn won tiền nhân công thì còn lại 300 nghìn won."
    }
   },
   {
    "n": 4,
    "screen": "jun",
    "start": 18.22,
    "end": 20.49,
    "text": {
     "ko": "6월도 똑같이 해 보면 이렇게 됩니다.",
     "en": "If we do the same for June, it comes out like this.",
     "vi": "Làm tương tự với tháng 6 thì được như thế này."
    },
    "easy": {
     "ko": "6월에는 300만 원을 팔았어요. 재료비 120만 원과 직원 월급 150만 원을 빼면 30만 원이 남아요.",
     "en": "In June, the café sold 3 million won. Take away 1.2 million won for ingredients and 1.5 million won for staff pay. 300,000 won is left.",
     "vi": "Tháng 6 bán được 3 triệu won. Trừ 1,2 triệu won nguyên liệu và 1,5 triệu won lương nhân viên thì còn lại 300 nghìn won."
    },
    "autoDescribe": {
     "ko": "6월 계산이에요. 매출 300만 원에서 재료비 120만 원과 인건비 150만 원을 빼면 30만 원이 남아요.",
     "en": "This is the calculation for June. Take 1.2 million won for ingredients and 1.5 million won for wages away from 3 million won in sales, and 300,000 won is left.",
     "vi": "Đây là phép tính của tháng 6. Lấy doanh thu 3 triệu won trừ 1,2 triệu won tiền nguyên liệu và 1,5 triệu won tiền nhân công thì còn lại 300 nghìn won."
    }
   },
   {
    "n": 5,
    "screen": "cmp",
    "start": 22.09,
    "end": 24.91,
    "text": {
     "ko": "두 달을 나란히 놓으면 차이가 한눈에 보이시죠?",
     "en": "If you put the two months side by side, you can see the difference at a glance, right?",
     "vi": "Đặt hai tháng cạnh nhau thì các bạn thấy ngay sự khác biệt, đúng không?"
    },
    "easy": {
     "ko": "3월과 6월을 옆에 놓고 비교해요. 판 돈은 다른데 남는 돈은 30만 원으로 같아요.",
     "en": "We compare March and June side by side. Sales are different, but what is left is the same: 300,000 won.",
     "vi": "Chúng ta so sánh tháng 3 và tháng 6. Tiền bán hàng khác nhau nhưng tiền còn lại đều là 300 nghìn won."
    },
    "autoDescribe": {
     "ko": "두 달을 비교한 표예요. 매출은 100만 원에서 300만 원이 됐어요. 나간 돈은 70만 원에서 270만 원이 됐어요. 남는 돈은 두 달 모두 30만 원이에요.",
     "en": "This table compares the two months. Sales went from 1 million to 3 million won. Money spent went from 700,000 to 2.7 million won. What is left is 300,000 won in both months.",
     "vi": "Đây là bảng so sánh hai tháng. Doanh thu tăng từ 1 triệu lên 3 triệu won. Tiền chi ra tăng từ 700 nghìn lên 2,7 triệu won. Số tiền còn lại của cả hai tháng đều là 300 nghìn won."
    }
   },
   {
    "n": 6,
    "screen": "cmp",
    "start": 25.81,
    "end": 28.96,
    "text": {
     "ko": "매출은 세 배가 되었지만 남는 돈은 그대로입니다.",
     "en": "Sales became three times bigger, but the money left is the same.",
     "vi": "Doanh thu tăng gấp ba nhưng số tiền còn lại vẫn như cũ."
    },
    "easy": {
     "ko": "세 배나 많이 팔았어요. 그런데 쓴 돈도 많아져서 남는 돈은 똑같아요.",
     "en": "The café sold three times as much. But it also spent more, so the same amount is left.",
     "vi": "Quán bán được gấp ba. Nhưng tiền chi ra cũng nhiều hơn nên số tiền còn lại vẫn như cũ."
    }
   },
   {
    "n": 7,
    "screen": "sum",
    "start": 30.56,
    "end": 34.41,
    "text": {
     "ko": "이렇게 장사가 잘돼 보여도 실속이 없는 경우가 있습니다.",
     "en": "Sometimes a business looks like it is doing well but has little real gain, just like this.",
     "vi": "Có những trường hợp trông thì buôn bán tốt nhưng thực ra không lời lãi bao nhiêu như thế này."
    },
    "easy": {
     "ko": "‘실속이 없다’는 겉으로는 좋아 보이지만 실제로 얻는 것이 적다는 뜻이에요.",
     "en": "The Korean phrase here means that something looks good on the outside, but you gain little from it.",
     "vi": "Cụm từ tiếng Hàn này có nghĩa là bề ngoài trông tốt nhưng thực ra thu được ít."
    }
   },
   {
    "n": 8,
    "screen": "sum",
    "start": 35.31,
    "end": 39.12,
    "text": {
     "ko": "그래서 매출만 보지 말고 나간 돈까지 꼭 빼 봐야 합니다.",
     "en": "So do not look only at sales. Always subtract the money spent too.",
     "vi": "Vì vậy, đừng chỉ nhìn doanh thu mà nhất định phải trừ cả tiền chi ra."
    },
    "easy": {
     "ko": "판 돈만 보지 마세요. 쓴 돈을 빼야 진짜 남는 돈을 알 수 있어요.",
     "en": "Do not look only at sales. Take away what you spent to know what is really left.",
     "vi": "Đừng chỉ nhìn tiền bán hàng. Phải trừ tiền đã chi mới biết thực sự còn lại bao nhiêu."
    }
   }
  ],
  "test": [
   {
    "question": {
     "ko": "남는 돈은 어떻게 구할까요?",
     "en": "How do you find the money left?",
     "vi": "Tính tiền còn lại như thế nào?"
    },
    "choices": [
     {
      "ko": "매출에 쓴 돈을 더해요",
      "en": "Add spending to sales",
      "vi": "Cộng tiền chi ra vào doanh thu"
     },
     {
      "ko": "매출에서 쓴 돈을 빼요",
      "en": "Take spending away from sales",
      "vi": "Lấy doanh thu trừ tiền chi ra"
     },
     {
      "ko": "재료비만 봐요",
      "en": "Look only at ingredient costs",
      "vi": "Chỉ xem tiền nguyên liệu"
     }
    ],
    "answer": 2,
    "why": {
     "ko": "남는 돈은 매출에서 재료비와 인건비 같은 쓴 돈을 뺀 거예요.",
     "en": "Money left is sales minus what was spent, such as ingredients and wages.",
     "vi": "Tiền còn lại là doanh thu trừ các khoản chi như nguyên liệu và nhân công."
    },
    "replaySentence": 3
   },
   {
    "question": {
     "ko": "매출 300만 원, 재료비 120만 원, 인건비 150만 원이에요. 남는 돈은 얼마일까요?",
     "en": "Sales are 3 million won, ingredients 1.2 million won, and wages 1.5 million won. How much is left?",
     "vi": "Doanh thu 3 triệu won, nguyên liệu 1,2 triệu won, nhân công 1,5 triệu won. Còn lại bao nhiêu?"
    },
    "choices": [
     {
      "ko": "30만 원",
      "en": "300,000 won",
      "vi": "300 nghìn won"
     },
     {
      "ko": "150만 원",
      "en": "1.5 million won",
      "vi": "1,5 triệu won"
     },
     {
      "ko": "180만 원",
      "en": "1.8 million won",
      "vi": "1,8 triệu won"
     }
    ],
    "answer": 1,
    "why": {
     "ko": "먼저 120만 원을 빼면 180만 원이에요. 거기서 150만 원을 빼면 30만 원이에요.",
     "en": "First take away 1.2 million won to get 1.8 million won. Then take away 1.5 million won to get 300,000 won.",
     "vi": "Trước tiên trừ 1,2 triệu won còn 1,8 triệu won. Sau đó trừ 1,5 triệu won còn 300 nghìn won."
    },
    "replaySentence": 4
   },
   {
    "question": {
     "ko": "6월 매출은 3월의 세 배였어요. 남는 돈은 어떻게 됐나요?",
     "en": "June sales were three times March sales. What happened to the money left?",
     "vi": "Doanh thu tháng 6 gấp ba tháng 3. Tiền còn lại thế nào?"
    },
    "choices": [
     {
      "ko": "세 배가 됐어요",
      "en": "It became three times bigger",
      "vi": "Tăng gấp ba"
     },
     {
      "ko": "모두 없어졌어요",
      "en": "It was all gone",
      "vi": "Không còn gì"
     },
     {
      "ko": "3월과 똑같았어요",
      "en": "It was the same as March",
      "vi": "Bằng tháng 3"
     }
    ],
    "answer": 3,
    "why": {
     "ko": "쓴 돈도 함께 늘어서 두 달 모두 30만 원이 남았어요.",
     "en": "Spending grew too, so 300,000 won was left in both months.",
     "vi": "Tiền chi ra cũng tăng nên cả hai tháng đều còn 300 nghìn won."
    },
    "replaySentence": 6
   }
  ]
 },
 "3": {
  "video": "lecture3.mp4",
  "duration": 40.96,
  "title": {
   "ko": "손님이 많은 시간",
   "en": "When Customers Come",
   "vi": "Giờ đông khách"
  },
  "screens": {
   "title": {
    "type": "text",
    "lines": [
     "손님이 많은 시간"
    ],
    "describe": {
     "ko": "제목 화면이에요. “손님이 많은 시간”이라고 적혀 있어요.",
     "en": "This is the title screen. It says “When Customers Come”.",
     "vi": "Đây là màn hình tiêu đề. Trên đó ghi “Giờ đông khách”."
    }
   },
   "line": {
    "type": "line",
    "heading": "시간마다 온 손님",
    "labels": [
     "오전 9시",
     "낮 12시",
     "오후 3시",
     "오후 6시"
    ],
    "values": [
     10,
     40,
     15,
     30
    ],
    "unit": "명",
    "describe": {
     "ko": "꺾은선그래프예요. 손님은 오전 9시에 10명, 낮 12시에 40명, 오후 3시에 15명, 오후 6시에 30명이에요. 가장 높은 곳은 낮 12시예요.",
     "en": "This is a line graph. There were 10 customers at 9 a.m., 40 at noon, 15 at 3 p.m., and 30 at 6 p.m. The highest point is noon.",
     "vi": "Đây là biểu đồ đường. Có 10 khách lúc 9 giờ sáng, 40 khách lúc 12 giờ trưa, 15 khách lúc 3 giờ chiều và 30 khách lúc 6 giờ chiều. Điểm cao nhất là 12 giờ trưa."
    }
   },
   "staff": {
    "type": "table",
    "heading": "시간마다 일하는 직원",
    "head": [
     "시간",
     "직원"
    ],
    "rows": [
     [
      "오전 9시",
      "1명"
     ],
     [
      "낮 12시",
      "3명"
     ],
     [
      "오후 3시",
      "1명"
     ],
     [
      "오후 6시",
      "2명"
     ]
    ],
    "describe": {
     "ko": "직원 표예요. 오전 9시에 1명, 낮 12시에 3명, 오후 3시에 1명, 오후 6시에 2명이 일해요.",
     "en": "This is a staff table. One person works at 9 a.m., three at noon, one at 3 p.m., and two at 6 p.m.",
     "vi": "Đây là bảng nhân viên. Có 1 người làm lúc 9 giờ sáng, 3 người lúc 12 giờ trưa, 1 người lúc 3 giờ chiều và 2 người lúc 6 giờ chiều."
    }
   },
   "sum": {
    "type": "text",
    "lines": [
     "바쁜 시간: 직원 더하기",
     "한가한 시간: 직원 줄이기"
    ],
    "describe": {
     "ko": "정리 화면이에요. “바쁜 시간에는 직원 더하기, 한가한 시간에는 직원 줄이기”라고 적혀 있어요.",
     "en": "This is the summary screen. It says “Busy hours: add staff. Quiet hours: fewer staff”.",
     "vi": "Đây là màn hình tóm tắt. Trên đó ghi “Giờ đông: thêm nhân viên. Giờ vắng: bớt nhân viên”."
    }
   }
  },
  "sentences": [
   {
    "n": 1,
    "screen": "title",
    "start": 1.0,
    "end": 5.97,
    "text": {
     "ko": "안녕하세요, 오늘은 카페에 손님이 언제 많이 오는지 알아보겠습니다.",
     "en": "Hello. Today we will find out when many customers come to the café.",
     "vi": "Xin chào các bạn. Hôm nay chúng ta sẽ tìm hiểu khi nào quán cà phê đông khách."
    },
    "easy": {
     "ko": "카페가 언제 바쁜지 알아보는 시간이에요.",
     "en": "We will learn when the café is busy.",
     "vi": "Chúng ta sẽ tìm hiểu khi nào quán đông."
    }
   },
   {
    "n": 2,
    "screen": "title",
    "start": 6.87,
    "end": 10.32,
    "text": {
     "ko": "하루 동안 온 손님의 수를 시간마다 세어 보았습니다.",
     "en": "We counted the number of customers who came during one day, hour by hour.",
     "vi": "Chúng tôi đã đếm số khách đến trong một ngày theo từng giờ."
    },
    "easy": {
     "ko": "하루에 손님이 몇 명 왔는지 시간별로 세었어요.",
     "en": "We counted how many customers came at each time of the day.",
     "vi": "Chúng tôi đếm xem mỗi giờ có bao nhiêu khách."
    }
   },
   {
    "n": 3,
    "screen": "line",
    "start": 11.92,
    "end": 14.54,
    "text": {
     "ko": "자, 이 선을 따라가 보면 여기서 확 튀죠?",
     "en": "Now, if you follow this line, it jumps up right here, doesn't it?",
     "vi": "Nào, nếu đi theo đường này thì đến đây nó vọt lên, đúng không?"
    },
    "easy": {
     "ko": "낮 12시에 손님이 40명으로 가장 많아졌다는 뜻이에요.",
     "en": "It means that noon had the most customers: 40 people.",
     "vi": "Nghĩa là 12 giờ trưa đông khách nhất: 40 người."
    },
    "autoDescribe": {
     "ko": "꺾은선그래프예요. 손님은 오전 9시에 10명, 낮 12시에 40명, 오후 3시에 15명, 오후 6시에 30명이에요. 가장 높은 곳은 낮 12시예요.",
     "en": "This is a line graph. There were 10 customers at 9 a.m., 40 at noon, 15 at 3 p.m., and 30 at 6 p.m. The highest point is noon.",
     "vi": "Đây là biểu đồ đường. Có 10 khách lúc 9 giờ sáng, 40 khách lúc 12 giờ trưa, 15 khách lúc 3 giờ chiều và 30 khách lúc 6 giờ chiều. Điểm cao nhất là 12 giờ trưa."
    }
   },
   {
    "n": 4,
    "screen": "line",
    "start": 15.44,
    "end": 17.41,
    "text": {
     "ko": "반대로 이쪽은 푹 꺼져 있습니다.",
     "en": "On the other hand, this side drops way down.",
     "vi": "Ngược lại, phía này lại tụt hẳn xuống."
    },
    "easy": {
     "ko": "오후 3시에는 손님이 15명으로 확 줄었다는 뜻이에요.",
     "en": "It means that the number fell to 15 customers at 3 p.m.",
     "vi": "Nghĩa là lúc 3 giờ chiều số khách giảm mạnh còn 15 người."
    },
    "autoDescribe": {
     "ko": "푹 꺼진 곳은 오후 3시예요. 손님이 15명이에요.",
     "en": "The low point is 3 p.m. There were 15 customers.",
     "vi": "Chỗ tụt xuống là 3 giờ chiều. Có 15 khách."
    }
   },
   {
    "n": 5,
    "screen": "line",
    "start": 18.31,
    "end": 21.79,
    "text": {
     "ko": "이렇게 손님이 몰리는 시간을 피크 타임이라고 합니다.",
     "en": "The time when customers crowd in like this is called peak time.",
     "vi": "Khoảng thời gian khách đổ đến đông như thế này được gọi là giờ cao điểm."
    },
    "easy": {
     "ko": "‘피크 타임’은 손님이 가장 많이 오는 시간이에요.",
     "en": "‘Peak time’ is when the most customers come.",
     "vi": "‘Giờ cao điểm’ là lúc khách đến đông nhất."
    }
   },
   {
    "n": 6,
    "screen": "staff",
    "start": 23.39,
    "end": 26.13,
    "text": {
     "ko": "그래서 사장님은 직원을 이렇게 나누었습니다.",
     "en": "So the owner divided the staff like this.",
     "vi": "Vì vậy, chủ quán đã phân chia nhân viên như thế này."
    },
    "easy": {
     "ko": "사장님은 바쁜 낮 12시에 직원을 3명으로 가장 많이 두었어요.",
     "en": "The owner put the most staff, three people, at noon when it is busy.",
     "vi": "Chủ quán xếp nhiều nhân viên nhất, 3 người, vào 12 giờ trưa là lúc đông khách."
    },
    "autoDescribe": {
     "ko": "직원 표예요. 오전 9시에 1명, 낮 12시에 3명, 오후 3시에 1명, 오후 6시에 2명이 일해요.",
     "en": "This is a staff table. One person works at 9 a.m., three at noon, one at 3 p.m., and two at 6 p.m.",
     "vi": "Đây là bảng nhân viên. Có 1 người làm lúc 9 giờ sáng, 3 người lúc 12 giờ trưa, 1 người lúc 3 giờ chiều và 2 người lúc 6 giờ chiều."
    }
   },
   {
    "n": 7,
    "screen": "staff",
    "start": 27.03,
    "end": 31.85,
    "text": {
     "ko": "손님이 뜸한 시간에 직원이 많으면 인건비가 새어 나가기 때문입니다.",
     "en": "That is because if there are many staff when customers are few, money leaks out as wages.",
     "vi": "Vì nếu có nhiều nhân viên vào lúc vắng khách thì tiền nhân công sẽ bị hao phí."
    },
    "easy": {
     "ko": "손님이 적은데 직원이 많으면 월급으로 돈이 많이 나가요.",
     "en": "If there are few customers but many staff, a lot of money goes to pay.",
     "vi": "Nếu ít khách mà nhiều nhân viên thì tốn nhiều tiền lương."
    }
   },
   {
    "n": 8,
    "screen": "sum",
    "start": 33.45,
    "end": 38.96,
    "text": {
     "ko": "바쁜 시간에는 더하고 한가한 시간에는 줄이는 것, 이것이 오늘의 핵심입니다.",
     "en": "Add staff in busy hours and cut back in quiet hours. That is today's main point.",
     "vi": "Thêm người vào giờ đông và bớt người vào giờ vắng, đó là điểm chính của hôm nay."
    },
    "easy": {
     "ko": "바쁠 때는 직원을 늘리고, 한가할 때는 줄여요. 오늘 가장 중요한 내용이에요.",
     "en": "Have more staff when it is busy and fewer when it is quiet. This is the most important idea today.",
     "vi": "Khi đông thì tăng nhân viên, khi vắng thì giảm. Đây là nội dung quan trọng nhất hôm nay."
    }
   }
  ],
  "test": [
   {
    "question": {
     "ko": "손님이 가장 많은 시간은 언제인가요?",
     "en": "When were there the most customers?",
     "vi": "Khi nào đông khách nhất?"
    },
    "choices": [
     {
      "ko": "오전 9시",
      "en": "9 a.m.",
      "vi": "9 giờ sáng"
     },
     {
      "ko": "낮 12시",
      "en": "Noon",
      "vi": "12 giờ trưa"
     },
     {
      "ko": "오후 3시",
      "en": "3 p.m.",
      "vi": "3 giờ chiều"
     }
    ],
    "answer": 2,
    "why": {
     "ko": "낮 12시에 손님이 40명으로 가장 많았어요.",
     "en": "Noon had the most customers: 40 people.",
     "vi": "12 giờ trưa đông nhất với 40 khách."
    },
    "replaySentence": 3
   },
   {
    "question": {
     "ko": "피크 타임은 무슨 뜻인가요?",
     "en": "What does peak time mean?",
     "vi": "Giờ cao điểm nghĩa là gì?"
    },
    "choices": [
     {
      "ko": "가게 문을 닫는 시간",
      "en": "When the shop closes",
      "vi": "Giờ đóng cửa"
     },
     {
      "ko": "직원이 쉬는 시간",
      "en": "When staff take a break",
      "vi": "Giờ nhân viên nghỉ"
     },
     {
      "ko": "손님이 몰리는 시간",
      "en": "When many customers come",
      "vi": "Giờ khách đến đông"
     }
    ],
    "answer": 3,
    "why": {
     "ko": "피크 타임은 손님이 가장 많이 몰리는 시간이에요.",
     "en": "Peak time is when the most customers come.",
     "vi": "Giờ cao điểm là lúc khách đến đông nhất."
    },
    "replaySentence": 5
   },
   {
    "question": {
     "ko": "손님이 적은 시간에 직원이 많으면 어떻게 될까요?",
     "en": "What happens if there are many staff when customers are few?",
     "vi": "Nếu vắng khách mà nhiều nhân viên thì sao?"
    },
    "choices": [
     {
      "ko": "인건비가 많이 나가요",
      "en": "Wages cost too much",
      "vi": "Tốn nhiều tiền nhân công"
     },
     {
      "ko": "손님이 바로 늘어나요",
      "en": "Customers increase right away",
      "vi": "Khách tăng ngay"
     },
     {
      "ko": "재료비가 없어져요",
      "en": "Ingredient costs disappear",
      "vi": "Không còn tiền nguyên liệu"
     }
    ],
    "answer": 1,
    "why": {
     "ko": "일하는 사람이 많으면 직원에게 주는 돈이 늘어나요.",
     "en": "More people working means more money paid to staff.",
     "vi": "Nhiều người làm thì phải trả nhiều tiền lương hơn."
    },
    "replaySentence": 7
   }
  ]
 },
 "4": {
  "video": "lecture4.mp4",
  "duration": 46.87,
  "title": {
   "ko": "손님 목소리 듣기",
   "en": "Listening to Customers",
   "vi": "Lắng nghe khách hàng"
  },
  "screens": {
   "title": {
    "type": "text",
    "lines": [
     "손님 목소리 듣기"
    ],
    "describe": {
     "ko": "제목 화면이에요. “손님 목소리 듣기”라고 적혀 있어요.",
     "en": "This is the title screen. It says “Listening to Customers”.",
     "vi": "Đây là màn hình tiêu đề. Trên đó ghi “Lắng nghe khách hàng”."
    }
   },
   "rec1": {
    "type": "sound",
    "lines": [
     "첫 번째 손님"
    ],
    "describe": {
     "ko": "“첫 번째 손님”이라는 글자와 스피커 그림이 있어요.",
     "en": "There are the words “First customer” and a picture of a speaker.",
     "vi": "Có dòng chữ “Khách hàng thứ nhất” và hình chiếc loa."
    }
   },
   "rec2": {
    "type": "sound",
    "lines": [
     "두 번째 손님"
    ],
    "describe": {
     "ko": "“두 번째 손님”이라는 글자와 스피커 그림이 있어요.",
     "en": "There are the words “Second customer” and a picture of a speaker.",
     "vi": "Có dòng chữ “Khách hàng thứ hai” và hình chiếc loa."
    }
   },
   "list": {
    "type": "table",
    "heading": "손님의 말 정리",
    "head": [
     "좋은 점",
     "고칠 점"
    ],
    "rows": [
     [
      "커피 맛",
      "좁은 자리"
     ],
     [
      "친절한 직원",
      ""
     ]
    ],
    "describe": {
     "ko": "손님의 말을 정리한 표예요. 좋은 점은 커피 맛과 친절한 직원이에요. 고칠 점은 좁은 자리예요.",
     "en": "This table sorts what the customers said. Good points: the taste of the coffee and kind staff. To fix: the small seating space.",
     "vi": "Đây là bảng sắp xếp lời khách nói. Điểm tốt là vị cà phê và nhân viên thân thiện. Điểm cần sửa là chỗ ngồi chật."
    }
   },
   "sum": {
    "type": "text",
    "lines": [
     "1 매출",
     "2 남는 돈",
     "3 손님이 많은 시간",
     "4 손님의 목소리"
    ],
    "describe": {
     "ko": "정리 화면이에요. 매출, 남는 돈, 손님이 많은 시간, 손님의 목소리라고 적혀 있어요.",
     "en": "This is the summary screen. It lists sales, what is left, when customers come, and what customers say.",
     "vi": "Đây là màn hình tóm tắt. Trên đó ghi doanh thu, tiền còn lại, giờ đông khách và ý kiến khách hàng."
    }
   }
  },
  "sentences": [
   {
    "n": 1,
    "screen": "title",
    "start": 1.0,
    "end": 6.05,
    "text": {
     "ko": "안녕하세요, 마지막 시간에는 손님의 목소리를 직접 들어 보겠습니다.",
     "en": "Hello. In this last class, we will listen to customers' voices ourselves.",
     "vi": "Xin chào các bạn. Trong buổi cuối này, chúng ta sẽ trực tiếp nghe tiếng nói của khách hàng."
    },
    "easy": {
     "ko": "마지막 수업이에요. 손님이 한 말을 직접 들어 봐요.",
     "en": "This is the last class. We will listen to what customers said.",
     "vi": "Đây là buổi cuối. Chúng ta sẽ nghe khách hàng nói."
    }
   },
   {
    "n": 2,
    "screen": "rec1",
    "start": 7.65,
    "end": 11.92,
    "text": {
     "ko": "먼저 첫 번째 손님입니다.",
     "en": "First, here is the first customer.",
     "vi": "Trước tiên là khách hàng thứ nhất."
    },
    "easy": {
     "ko": "첫 번째 손님은 커피는 맛있지만 자리가 좁다고 했어요.",
     "en": "The first customer said the coffee is good but the space is too small.",
     "vi": "Khách thứ nhất nói cà phê ngon nhưng chỗ ngồi chật."
    },
    "sound": {
     "start": 9.96,
     "end": 11.92,
     "text": {
      "ko": "커피는 맛있는데 자리가 너무 좁아요.",
      "en": "The coffee is good, but the space is too small.",
      "vi": "Cà phê ngon nhưng chỗ ngồi chật quá."
     }
    }
   },
   {
    "n": 3,
    "screen": "rec1",
    "start": 12.82,
    "end": 16.71,
    "text": {
     "ko": "방금 이 말에 답이 두 개나 들어 있습니다. 눈치채셨나요?",
     "en": "There are two answers in what was just said. Did you notice?",
     "vi": "Trong câu nói vừa rồi có đến hai câu trả lời. Các bạn có nhận ra không?"
    },
    "easy": {
     "ko": "답 두 개는 이거예요. 좋은 점은 커피 맛이고, 고칠 점은 좁은 자리예요.",
     "en": "These are the two answers. The good point is the coffee, and the point to fix is the small space.",
     "vi": "Hai câu trả lời là: điểm tốt là vị cà phê, điểm cần sửa là chỗ ngồi chật."
    }
   },
   {
    "n": 4,
    "screen": "rec2",
    "start": 18.31,
    "end": 23.17,
    "text": {
     "ko": "이번에는 두 번째 손님입니다.",
     "en": "Now here is the second customer.",
     "vi": "Lần này là khách hàng thứ hai."
    },
    "easy": {
     "ko": "두 번째 손님은 직원이 친절해서 또 오고 싶다고 했어요.",
     "en": "The second customer wants to come back because the staff are kind.",
     "vi": "Khách thứ hai muốn quay lại vì nhân viên thân thiện."
    },
    "sound": {
     "start": 20.72,
     "end": 23.17,
     "text": {
      "ko": "직원분이 친절해서 또 오고 싶어요.",
      "en": "The staff are kind, so I want to come again.",
      "vi": "Nhân viên thân thiện nên tôi muốn quay lại."
     }
    }
   },
   {
    "n": 5,
    "screen": "list",
    "start": 24.77,
    "end": 26.89,
    "text": {
     "ko": "들은 내용을 이렇게 나누어 보았습니다.",
     "en": "I sorted what we heard like this.",
     "vi": "Tôi đã sắp xếp những gì chúng ta nghe được như thế này."
    },
    "easy": {
     "ko": "손님의 말을 좋은 점과 고칠 점으로 나누었어요.",
     "en": "We sorted what customers said into good points and points to fix.",
     "vi": "Chúng ta chia lời khách nói thành điểm tốt và điểm cần sửa."
    },
    "autoDescribe": {
     "ko": "손님의 말을 정리한 표예요. 좋은 점은 커피 맛과 친절한 직원이에요. 고칠 점은 좁은 자리예요.",
     "en": "This table sorts what the customers said. Good points: the taste of the coffee and kind staff. To fix: the small seating space.",
     "vi": "Đây là bảng sắp xếp lời khách nói. Điểm tốt là vị cà phê và nhân viên thân thiện. Điểm cần sửa là chỗ ngồi chật."
    }
   },
   {
    "n": 6,
    "screen": "list",
    "start": 27.79,
    "end": 31.27,
    "text": {
     "ko": "고칠 점은 그냥 흘려듣지 말고 바로 손을 봐야 합니다.",
     "en": "Do not just let the points to fix go in one ear and out the other. Take care of them right away.",
     "vi": "Với những điểm cần sửa, đừng nghe rồi bỏ qua mà phải khắc phục ngay."
    },
    "easy": {
     "ko": "‘손을 보다’는 고친다는 뜻이에요. 불편한 점은 바로 고쳐야 해요.",
     "en": "The Korean phrase here means ‘to fix’. Problems should be fixed right away.",
     "vi": "Cụm từ tiếng Hàn này có nghĩa là ‘sửa chữa’. Điểm bất tiện cần được sửa ngay."
    }
   },
   {
    "n": 7,
    "screen": "sum",
    "start": 32.87,
    "end": 39.16,
    "text": {
     "ko": "지금까지 매출, 남는 돈, 손님이 많은 시간, 그리고 손님의 목소리를 살펴보았습니다.",
     "en": "So far we have looked at sales, what is left, when customers come, and customers' voices.",
     "vi": "Đến đây, chúng ta đã tìm hiểu về doanh thu, tiền còn lại, giờ đông khách và tiếng nói của khách hàng."
    },
    "easy": {
     "ko": "네 번의 수업에서 배운 것을 다시 모았어요.",
     "en": "This brings together what we learned in the four classes.",
     "vi": "Đây là những gì chúng ta đã học trong bốn buổi."
    }
   },
   {
    "n": 8,
    "screen": "sum",
    "start": 40.06,
    "end": 44.87,
    "text": {
     "ko": "이 네 가지를 함께 보면 카페가 제대로 보입니다. 수고하셨습니다.",
     "en": "If you look at these four together, you can see the café clearly. Thank you for your work.",
     "vi": "Xem cả bốn điều này cùng nhau thì sẽ thấy rõ quán cà phê. Cảm ơn các bạn đã cố gắng."
    },
    "easy": {
     "ko": "네 가지를 모두 봐야 카페가 잘되는지 알 수 있어요.",
     "en": "You need to look at all four to know if the café is doing well.",
     "vi": "Phải xem cả bốn điều mới biết quán có hoạt động tốt không."
    }
   }
  ],
  "test": [
   {
    "question": {
     "ko": "첫 번째 손님이 좋다고 한 것은 무엇인가요?",
     "en": "What did the first customer like?",
     "vi": "Khách thứ nhất thích điều gì?"
    },
    "choices": [
     {
      "ko": "커피 맛",
      "en": "The taste of the coffee",
      "vi": "Vị cà phê"
     },
     {
      "ko": "넓은 자리",
      "en": "The large space",
      "vi": "Chỗ ngồi rộng"
     },
     {
      "ko": "싼 가격",
      "en": "The low price",
      "vi": "Giá rẻ"
     }
    ],
    "answer": 1,
    "why": {
     "ko": "첫 번째 손님은 커피는 맛있는데 자리가 좁다고 했어요.",
     "en": "The first customer said the coffee is good but the space is small.",
     "vi": "Khách thứ nhất nói cà phê ngon nhưng chỗ ngồi chật."
    },
    "replaySentence": 2
   },
   {
    "question": {
     "ko": "두 번째 손님은 왜 또 오고 싶다고 했나요?",
     "en": "Why does the second customer want to come again?",
     "vi": "Vì sao khách thứ hai muốn quay lại?"
    },
    "choices": [
     {
      "ko": "집이 가까워서",
      "en": "The café is near home",
      "vi": "Vì gần nhà"
     },
     {
      "ko": "직원이 친절해서",
      "en": "The staff are kind",
      "vi": "Vì nhân viên thân thiện"
     },
     {
      "ko": "음악이 좋아서",
      "en": "The music is good",
      "vi": "Vì nhạc hay"
     }
    ],
    "answer": 2,
    "why": {
     "ko": "두 번째 손님은 직원이 친절해서 또 오고 싶다고 했어요.",
     "en": "The second customer said the staff are kind.",
     "vi": "Khách thứ hai nói nhân viên thân thiện."
    },
    "replaySentence": 4
   },
   {
    "question": {
     "ko": "이 카페가 고쳐야 할 점은 무엇인가요?",
     "en": "What does this café need to fix?",
     "vi": "Quán cà phê này cần sửa điều gì?"
    },
    "choices": [
     {
      "ko": "커피 맛",
      "en": "The taste of the coffee",
      "vi": "Vị cà phê"
     },
     {
      "ko": "친절한 직원",
      "en": "The kind staff",
      "vi": "Nhân viên thân thiện"
     },
     {
      "ko": "좁은 자리",
      "en": "The small space",
      "vi": "Chỗ ngồi chật"
     }
    ],
    "answer": 3,
    "why": {
     "ko": "고칠 점은 좁은 자리예요. 커피 맛과 친절한 직원은 좋은 점이에요.",
     "en": "The point to fix is the small space. The coffee and kind staff are good points.",
     "vi": "Điểm cần sửa là chỗ ngồi chật. Cà phê và nhân viên thân thiện là điểm tốt."
    },
    "replaySentence": 5
   }
  ]
 }
};
