-- 건네기 메뉴를 새로 짠다. 음료: 뱅쇼·쌍화차·맥주·에스프레소·아이스 아메리카노·유자차·달빛걷기·히비스커스 / 간식: 붕어빵·귤·손만두·쿠키·부쉬드 노엘·치즈케이크·육포·컵라면
-- 메뉴에서 빠진 예전 종류도 이미 받은 선물이 읽히도록 그대로 둔다.
alter table public.gifts drop constraint gifts_kind_check;
alter table public.gifts add constraint gifts_kind_check check (kind in (
  'coffee', 'americano', 'snack', 'tea', 'beer', 'siru', 'rainbow', 'songpyeon',
  'mochi', 'yakgwa', 'tangerine', 'apple', 'minishell', 'haribo', 'makgeolli',
  'cocoa', 'gingerbread', 'stollen', 'xmascake',
  'vanillalatte', 'cappuccino', 'bungeoppang', 'cupbokki',
  'vinchaud', 'warmmilk', 'cookie', 'buche',
  'ssanghwa', 'espresso', 'yuja', 'moonwalk', 'hibiscus', 'mandu', 'cheesecake', 'jerky', 'cupramen'));
