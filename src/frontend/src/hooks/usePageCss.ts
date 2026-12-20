import { useEffect } from "react";

// Nạp 1 file CSS chỉ trong lúc trang đang mở, rời trang thì gỡ ra.
// Cần thiết vì login.css và register.css cùng định nghĩa .form-group, body...
// giống hệt cách bản Thymeleaf mỗi trang nạp CSS riêng của nó.
export default function usePageCss(href: string) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.pageCss = href;
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [href]);
}
