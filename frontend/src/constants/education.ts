import type { EducationItem } from "@/types";

// The existing database calls the score field cgpa. Keep the qualification in its value.
export const educationData: EducationItem = {
  institution: "Brainware University, Kolkata",
  degree: "B.Tech in Computer Science and Engineering (AI & ML)",
  cgpa: "SGPA 9.58/10",
  period: "August 2023 to July 2027 (expected)",
  highlights: [],
};
export const schools: EducationItem[] = [
  {
    institution: "Garh Haripur G N High School",
    degree: "Higher Secondary (Class 12)",
    cgpa: "75%",
    period: "2023",
  },
  {
    institution: "Bandhuchak Gaya Prasad Sikhsha Niketan",
    degree: "Madhyamik (Class 10)",
    cgpa: "92.59%",
    period: "2021",
  },
];
export const educationList = [educationData, ...schools];
