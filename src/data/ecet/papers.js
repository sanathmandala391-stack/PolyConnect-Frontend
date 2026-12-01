/**
 * Official TS / TG ECET Previous Question Papers Repository (2017 – 2026)
 * Pre-indexed in-memory for instant zero-lag directory browsing.
 */

const RAW_ECET_RECORDS = [
  // ===================== 2026 =====================
  { year: 2026, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1h49bO-jiDA7mKm_mN3qqt06D77rzfAPu/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1lqXSXwn21hxKP4yV_vB2EnZLFfn2Y7Eb/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1j8Uf1MgNUEB6gJ3FK1A1n1axskHDQ0H6/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1jI1D6NrUbyGNlzkej_5xEpzpEpg7BSf6/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1R94cOYav1M60gEuQ5zviyWyj2L2WQziC/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1VAgGGBGlbz5WBlb4NSZ92KAHWbt02Bid/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1J8BPjsMVStof1o-nX20EqMIjEWVZm6-S/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1n5XLZiXiXoiSJ2PrnfFzI-j4t-EUF4lF/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Mining", paperUrl: "https://drive.google.com/file/d/17dcubL20BewFXLqUhyazOQnFnkgg35r4/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1xG5Z6IvKOJyMvrvYvAwdPUzQW4Xbg9tp/preview", linkType: "Google Drive", backupUrl: "", note: "" },
  { year: 2026, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1x2ijlb0YtQ9szor5k7uvPjMhBuHVjmIe/preview", linkType: "Google Drive", backupUrl: "", note: "" },

  // ===================== 2025 =====================
  { year: 2025, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1bBk1y-fSE24lpexzz4Hmwv_GbanMYKs2/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1Z4TF-iGg_YTUKYTbdVelZidMhtxA_eN0/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1aEPmn7m7GdcfZVJ00-4VS1kd4eFJvSzW/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1bvWHOWi0PyDGdPDQMu5CE5OwvvKDI_uh/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/129Pr01HIZTX6Be8OByZ6_zzvWZYUHhgm/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1bYDMIlZ1JudkwrhXdsR_JMihfg1ZeXyA/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1vznLNOOiIn5yq-0ca2Mml-igSpsWXlJ7/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1m8pEF7fV6qczA9TlR7ye7XskpgYXVnIM/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1mEOiTeBqUrHhd_w0SUTaLoYfrwFu5eF7/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1LOJyQh9T8F-hO3WD7UYmqkw_JrltTlTL/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },
  { year: 2025, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1Wb2oh0x7REMz7hp4mSm4-E17IkqNEvkh/preview", linkType: "Google Drive", backupUrl: "", note: "Checked: file name matched" },

  // ===================== 2024 =====================
  { year: 2024, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1ImvHw7ciSjCIR2XSVbtffgQS5fA0y8pS/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "EEE", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Electrical_and_Electronics_Engineering_Question_Paper_e3516f6922f21b1120a7b64a24ed7ba7.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "ECE", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Electronics_and_Communication_Engineering_Question_Paper_8ff6bd7aa0c5978e38b2ddd69f248629.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "EIE", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Electronics_and_Instrumentation_Engineering_Question_Paper_16ffdec81315a87ca33ce4eae3beb0e1.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1YLTk6CGKIAe6oc3PMgV33ciBDkJXeczd/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1jilK45x_6lRwWenSvyGtVmd09OkruTfm/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Chemical", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Chemical_Engineering_Question_Paper_8ea3a60e7ebe3a6d3d1db822eaee81ca.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Mining", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Mining_Engineering_Question_Paper_c57a027e5cf8c6131d5597231e79e615.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Metallurgy", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_Metallurgical_Engineering_Question_Paper_fd1c906889999b403f12c6ae859310f3.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "B.Sc Maths", paperUrl: "https://images.collegedunia.com/public/image/TS_ECET_2024_B_Sc_Mathematics_Question_Paper_b660606c7d69c2b17d7b5dbab4472758.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2024, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1TszxQBeKU3d9IKHqdNw-DnxDbfrJy6VH/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },

  // ===================== 2023 =====================
  { year: 2023, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1FkXsYnNDQFwiqKUNVeZGT9A25Ou-VgyB/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1fq8hyR5JPItStdu1E5ERQYBVWl8eU5CA/preview", note: "Not opened" },
  { year: 2023, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1nuLoRQW3vuyK0HQ2ZTI6vOXhYg_FJmIV/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "ECE", paperUrl: "https://drive.google.com/file/d/17fETkgm7mnQFSp8-eN0y6FVwvRDIJfyF/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1VCCX98WAP6Z_p8k9myJkFKiEJPvQXWpW/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/14To2MQycQhZnozscuyZExlaZmwpL4zW1/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1pB_PlGBu0HBloG4LyzPM7VUF4cGsk5Bz/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1E0ViBjIjnRvoyl2M9Flq4DQMIbBlw7vR/preview", note: "Not opened" },
  { year: 2023, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1VS2j8JhRFujI1kUAQ6cyClkRvxhptYqn/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1p1DUMqCzLKcdMeIm1foIgFSsKz6osIX9/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1Jqp-WFtKOe2dKMWNtHguHDf0gGo8V_0Q/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1NzAiiHwTCqOgrxYOYNc9oIF_jZ4nc3pm/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2023, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1l_XLKC9XrIF-ES2fi4rwfc-D7-RfmOBt/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/154j0aG-Xv7U5fqU-ANWALWC1Pwoxtf6_/preview", note: "Not opened" },

  // ===================== 2022 =====================
  { year: 2022, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1L43QdTO1FsB1c6MxLx1mNANEof9puAQh/preview", linkType: "Google Drive", backupUrl: "https://static.collegedekho.com/media/uploads/2024/03/11/computer-science-and-engineering_dI8PkeQ.pdf", note: "Main link not opened; backup PDF checked" },
  { year: 2022, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1xBDmFhwfPL2CUntl46iEO2PUGu2-dRHo/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2022, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1lKpkqpyt8bNDOCtkfWJ-zMVx04NEVeHc/preview", linkType: "Google Drive", backupUrl: "https://static.collegedekho.com/media/uploads/2024/03/11/electronics-and-communication-engineering.pdf", note: "Main link not opened; backup PDF checked" },
  { year: 2022, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1uJHH6_OEvHScM_FD6I20ttCUGOsgq3aB/preview", linkType: "Google Drive", backupUrl: "https://static.collegedekho.com/media/uploads/2024/03/11/mechanical-engineering.pdf", note: "Main link not opened; backup PDF checked" },
  { year: 2022, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1_lUfR8k5oqXsKD-4bF-frKOWWByeTHpQ/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1xFVLRCRyxPcMSVVNp3VViV5vzbcwLnVG/preview", note: "Not opened" },
  { year: 2022, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1K4ZX2oYX6GwnS3glmQiKf1vemABFrYkE/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/12oB7UplgJRpnTM2TULoJOmHLEh34t1Xf/preview", note: "Not opened" },
  { year: 2022, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1F0GIr80A1d-9RO3z8py4SWlDLle3PZzM/preview", linkType: "Google Drive", backupUrl: "https://static.collegedekho.com/media/uploads/2024/03/11/mining-engineering.pdf", note: "Main link not opened; backup PDF checked" },
  { year: 2022, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1QgHXLrUPjrIcGXweV_ZXs5OcSXSodzlc/preview", linkType: "Google Drive", backupUrl: "https://static.collegedekho.com/media/uploads/2024/03/11/metallurgical-engineering.pdf", note: "Main link not opened; backup PDF checked" },
  { year: 2022, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/15lrwjqQlfLOV2YJGEOCgUngQS0tgZn5-/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },

  // ===================== 2021 =====================
  { year: 2021, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1nHWnGnF1f4oh69AN6uvzXw9mp53zxnrB/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1AJv5wK4V69hdLoqCbd1598znX47BK69s/preview", note: "Not opened" },
  { year: 2021, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1TAI_R0JCpU1897fC08IwZDdUW8N-5ahC/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/13P_7fUcbgxuwrNZUiEhs43vwZni5o8IH/preview", note: "Not opened" },
  { year: 2021, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1sF48YudyssEjW6yFHzvrsQvnYJZS-PFU/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1Yo-dozwvSxfxs8JTItLFPFrNnJ1czM8c/preview", note: "Not opened" },
  { year: 2021, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1LkoMxpmuoUdZV01_UFk5nkabIHs1PfkZ/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1PAm5-YeIwejvdpf5G6a-BKBT1DMwK_nI/preview", note: "Not opened" },
  { year: 2021, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1K-iBj2WC2CPSYWQRRCiH950bIbftnHmW/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1rQBvvNCqYOij3g-up3qzw3JksqYbketD/preview", note: "Not opened" },
  { year: 2021, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1eDF-5R1caf9aLJBRoDOZSfqdULrIVble/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1QhivIB-JbP2rKfrIhdXlmCe_foqXgxzF/preview", note: "Not opened" },
  { year: 2021, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1bgbLMuNDEDh8E3pLw4eZef8y7_pvM_OL/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/13wmhQBQf2XMXUjRRhzfkn25Oo1a75DNe/preview", note: "Not opened" },
  { year: 2021, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1nMpTlqJSMnuYQqyrnMRw84qWhQOQjPTl/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1NqC_HMnA7Mhz_cwASjP3SokQwA5MCDg4/preview", note: "Not opened" },
  { year: 2021, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1pDGSyC2R_i6WHiUdu4V0LzSsyLeFT3ox/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1q0-RWPvwJousbU-ufKDyslbjr_ZfV7JF/preview", note: "Not opened" },
  { year: 2021, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1WTkXxqCUnyrU59XkhDfXXheERUNw1t8S/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2021, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1apknyb9IrXULP95EGQ4xx0a3ssT2xHHp/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },

  // ===================== 2020 =====================
  { year: 2020, branch: "CSE", paperUrl: "https://drive.google.com/file/d/1VCOaGrzL8jDaBDA7UzRivKEnFYXCTQNa/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1F1LnUO61ekuyxx6Yeta5yvH43vUf1BEp/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1xPjSxPbmZmw00YmdEQ653uYbhp_wuTWi/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1Ws7YaBqb3Yat22s4cb66Mwrz3ALYUkmI/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1kAkNv_K3thp3qETgpa3zkBVA5moUXa0b/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "Civil", paperUrl: "https://drive.google.com/file/d/14wD-CIuWCjMvzX8LD089iVw5FaFZ7dey/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1CS7HRX-P5ikP7TiFYQWcvhdrIez0-fFs/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2020, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1UQZXwx857B5rTdG9VYL_xCw4QpoJyRkV/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },

  // ===================== 2019 =====================
  { year: 2019, branch: "CSE", paperUrl: "https://drive.google.com/file/d/15vFdnifPR0Cvk3Uiz3K_w44cofT0FRMX/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1KIUwv05IwxeSxAp9V9_ZzHgIwwJCr-UH/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1z6CVo6qcd5paGEPTkSb4akjXjYnjyw8C/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1ianW6sHrjwDR8CjYGOmE3fi0E7-Zpt6Q/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1vaca5T3On27oeirIarHDljT7GYRAKqGi/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1uElyvM7SwwYXsBfVpKN6qHDQHKuP9YuZ/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1tx46SSjNK76r0zwvs2i2iZzdt6aleFmA/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1rrvjC_WeLW4bbp6_Tr33xtAjguD2L-r4/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1Hf1VslGhA410gSHSuOqhQmo06bwZf03c/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1fA78pUfWzlZpUZAIJbiEGPnKo_3VbPx0/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2019, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1CUXQWH-0fFUkHeorqYfB-CpWAWwGwjaH/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },

  // ===================== 2018 =====================
  { year: 2018, branch: "CSE", paperUrl: "https://drive.google.com/file/d/14nVg6_EGoUsgFzDa-LvjI0VgZZFMy3zu/preview", linkType: "Google Drive", backupUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Computer-Science-and-Engineering-9th-May-2018-Shift-1.pdf", note: "Not opened" },
  { year: 2018, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1QkI89VPprXFktN5yn158Z31fcDWCjLFu/preview", linkType: "Google Drive", backupUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Electrical-and-Electronics-Engineering-9th-May-2018-Shift-1.pdf", note: "Not opened" },
  { year: 2018, branch: "ECE", paperUrl: "https://drive.google.com/file/d/1829oqIDsMgP8ZCz_AP4MZ_gsA7LckOgo/preview", linkType: "Google Drive", backupUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Electronics-and-Communication-Engineering-9th-May-2018-Shift-1.pdf", note: "Not opened" },
  { year: 2018, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1KMOaSQc5aAwd2VR12-148MHgHbT1ELXu/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1YfwO2BjpuDH6_veYDXSDTR4evidX8ERY/preview", note: "Not opened" },
  { year: 2018, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1h6gvgRHOs5iwfT0NE_x7IsveDOj0m04I/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1TEKdGLNsb-EMZYAij5H62s9LUYC0bgau/preview", note: "Not opened" },
  { year: 2018, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1AMRopZwTRG5ZV6Mn093t4JofvrrGNpuy/preview", linkType: "Google Drive", backupUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Civil-Engineering-9th-May-2018-Shift-1.pdf", note: "Not opened" },
  { year: 2018, branch: "Chemical", paperUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Chemical-Engineering-9th-May-2018-Shift-1.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2018, branch: "Mining", paperUrl: "https://drive.google.com/file/d/1mehgqsFBnxhWyvrYuRQN6ylq2uiPp49E/preview", linkType: "Google Drive", backupUrl: "https://drive.google.com/file/d/1r1wd9gY5Awyiy21oiH3kXTfPAPz2dboU/preview", note: "Not opened" },
  { year: 2018, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/1utmFinsRzXaYMyRSBNn0wZfEMy8qda1Z/preview", linkType: "Google Drive", backupUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Metallurgical-Engineering-9th-May-2018-Shift-1.pdf", note: "Not opened" },
  { year: 2018, branch: "B.Sc Maths", paperUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-BSc-Mathematics-9th-May-2018-Shift-1.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },
  { year: 2018, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1NWOWq8borBQbBfBZ57d9wCx9mnSR6XpS/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2018, branch: "Biotechnology", paperUrl: "https://upiqpbank.com/wp-content/uploads/2018/10/TS-ECET-2018-Bio-Technology-9th-May-2018-Shift-1.pdf", linkType: "PDF", backupUrl: "", note: "Not opened" },

  // ===================== 2017 =====================
  { year: 2017, branch: "CSE", paperUrl: "https://drive.google.com/file/d/0B1P_0rIspBTjUWpPU2Z6MjV0czg/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "EEE", paperUrl: "https://drive.google.com/file/d/1CVwtoehRgHdbH8YZjB_7t7m00D94UOBS/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened; title does not say TS, check first page" },
  { year: 2017, branch: "ECE", paperUrl: "https://drive.google.com/file/d/0B1P_0rIspBTjNVpyVElqM2JpeUk/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "EIE", paperUrl: "https://drive.google.com/file/d/1ugHss9Z5oX5Xg2CcJT59_zD-YO-ouYwA/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Mechanical", paperUrl: "https://drive.google.com/file/d/1-Hfk2HLS0-qhGt99A-76Oru67cIHhfwD/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Civil", paperUrl: "https://drive.google.com/file/d/1rqMHpZn-ktQpcI7MICc5IMCM1yqZ5fcX/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Chemical", paperUrl: "https://drive.google.com/file/d/1Ztyst3FOGQSGB6nH4jwQeLctnktc9c0H/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Mining", paperUrl: "https://drive.google.com/file/d/0B1P_0rIspBTjS0xYalBmU3dGbmc/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Metallurgy", paperUrl: "https://drive.google.com/file/d/0B1P_0rIspBTjWVd6TXIxY1U3cEE/preview?resourcekey=0-CKwPiEaUphYy8L23RA6F2g", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "B.Sc Maths", paperUrl: "https://drive.google.com/file/d/1gXhc7oLIhL5kRnSgVg0fM8xjm-d4rGdb/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Pharmacy", paperUrl: "https://drive.google.com/file/d/1mDdF6vPxrLCQgoYmOE_ySYVxypHw2JOc/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
  { year: 2017, branch: "Biotechnology", paperUrl: "https://drive.google.com/file/d/1QLPwYFkItowUkda6DIsfdBN-9YdGorl6/preview", linkType: "Google Drive", backupUrl: "", note: "Not opened" },
];

export const ECET_PAPERS = RAW_ECET_RECORDS.map((item) => ({
  ...item,
  id: `${item.year}-${item.branch.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  title: `TS/TG ECET ${item.year} — ${item.branch} Question Paper`,
  hasBackup: Boolean(item.backupUrl),
  isPdf: item.linkType === "PDF",
}));

export const ECET_YEARS = Array.from(
  new Set(ECET_PAPERS.map((p) => p.year))
).sort((a, b) => b - a);

// O(1) directory indices built once at module load for zero-lag folder navigation
export const PAPERS_BY_BRANCH = ECET_PAPERS.reduce((acc, paper) => {
  if (!acc[paper.branch]) acc[paper.branch] = [];
  acc[paper.branch].push(paper);
  return acc;
}, {});

export const PAPERS_BY_YEAR = ECET_PAPERS.reduce((acc, paper) => {
  if (!acc[paper.year]) acc[paper.year] = [];
  acc[paper.year].push(paper);
  return acc;
}, {});

/**
 * Extracts Google Drive file ID and optional resourcekey.
 */
function parseDriveUrl(url) {
  if (!url || !url.includes("drive.google.com")) return null;
  const match = url.match(/\/file\/d\/([^/?]+)/);
  if (!match) return null;
  const id = match[1];
  const rkMatch = url.match(/[?&]resourcekey=([^&]+)/);
  return {
    id,
    resourcekey: rkMatch ? rkMatch[1] : null,
  };
}

/**
 * Returns the fastest embeddable preview URL for the modal viewer.
 * Google Drive uses native `/preview`; raw external PDFs use Google Docs Viewer fallback or direct PDF.
 */
export function getPaperPreviewUrl(url) {
  if (!url) return "";
  if (url.includes("drive.google.com")) {
    return url;
  }
  // External PDFs often disallow direct iframe embedding or render slower inside frames;
  // Google Docs gview reliably embeds external PDFs inside the portal modal cleanly.
  return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`;
}

/**
 * Returns the URL for opening full-screen in a new browser tab with zero lag.
 */
export function getPaperOpenTabUrl(url) {
  if (!url) return "";
  const drive = parseDriveUrl(url);
  if (drive) {
    const rk = drive.resourcekey ? `?resourcekey=${drive.resourcekey}` : "";
    return `https://drive.google.com/file/d/${drive.id}/view${rk}`;
  }
  return url;
}

/**
 * Returns a direct download URL.
 */
export function getPaperDownloadUrl(url) {
  if (!url) return "";
  const drive = parseDriveUrl(url);
  if (drive) {
    const rk = drive.resourcekey ? `&resourcekey=${drive.resourcekey}` : "";
    return `https://drive.google.com/uc?export=download&id=${drive.id}${rk}`;
  }
  return url;
}

export function getUrlHostType(url) {
  if (!url) return "Unknown";
  if (url.includes("drive.google.com")) return "Google Drive";
  return "Direct PDF";
}
