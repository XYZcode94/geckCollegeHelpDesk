// src/data/facultyPhotoRegistry.ts

/**
 * Deterministic mapping between institutional identifiers and static photo assets.
 * 
 * Supports:
 * - Permanent Institutional Codes (employeeId / facultyCode)
 * - Official College & Personal Emails (lowercase trimmed)
 * - URL-safe profile slugs (kebab-case)
 * 
 * Existing disk files under /public/faculty/ remain completely untouched.
 */
export const LEGACY_FACULTY_PHOTO_MAP: Record<string, string> = {
  // =========================================================================
  // 1. COMPUTER SCIENCE & ENGINEERING (CSE)
  // =========================================================================
  // Dr. Neeraj Kumar (HOD)
  "emp-cse-neera-1": "/faculty/Dr. Neeraj Kumar.jpg",
  "emp-cse-hod": "/faculty/Dr. Neeraj Kumar.jpg",
  "neeraj.cse@geckishanganj.ac.in": "/faculty/Dr. Neeraj Kumar.jpg",
  "dr-neeraj-kumar": "/faculty/Dr. Neeraj Kumar.jpg",

  // Dr. Niraj Kumar
  "emp-cse-niraj-2": "/faculty/Dr. Niraj Kumar.jpg",
  "nirajkumarrocks99@gmail.com": "/faculty/Dr. Niraj Kumar.jpg",
  "niraj.cse@geckishanganj.ac.in": "/faculty/Dr. Niraj Kumar.jpg",
  "dr-niraj-kumar": "/faculty/Dr. Niraj Kumar.jpg",

  // Prof. Lalan Kumar Ram
  "emp-cse-lalan-3": "/faculty/Prof. Lalan Kumar Ram.jpg",
  "lalan.cse@gmail.com": "/faculty/Prof. Lalan Kumar Ram.jpg",
  "lalan.cse@geckishanganj.ac.in": "/faculty/Prof. Lalan Kumar Ram.jpg",
  "prof-lalan-kumar-ram": "/faculty/Prof. Lalan Kumar Ram.jpg",

  // Prof. Zoheb Hasan
  "emp-cse-zoheb-4": "/faculty/Prof. Zoheb Hasan.jpg",
  "zohebhasan54@gmail.com": "/faculty/Prof. Zoheb Hasan.jpg",
  "zoheb.cse@geckishanganj.ac.in": "/faculty/Prof. Zoheb Hasan.jpg",
  "prof-zoheb-hasan": "/faculty/Prof. Zoheb Hasan.jpg",

  // Prof. Rajeev Ranjan (CSE)
  "emp-cse-rajee-5": "/faculty/Prof. Rajeev Ranjan cse.jpg",
  "prof.rranjancse@gmail.com": "/faculty/Prof. Rajeev Ranjan cse.jpg",
  "rajeev.cse@geckishanganj.ac.in": "/faculty/Prof. Rajeev Ranjan cse.jpg",
  "prof-rajeev-ranjan-cse": "/faculty/Prof. Rajeev Ranjan cse.jpg",

  // Prof. Ajay Kumar
  "emp-cse-ajayk-6": "/faculty/Prof. Ajay Kumar.jpg",
  "akpoddar86@gmail.com": "/faculty/Prof. Ajay Kumar.jpg",
  "ajay.cse@geckishanganj.ac.in": "/faculty/Prof. Ajay Kumar.jpg",
  "prof-ajay-kumar": "/faculty/Prof. Ajay Kumar.jpg",

  // =========================================================================
  // 2. CIVIL ENGINEERING (CE)
  // =========================================================================
  // Prof. Abhishek Kumar Ravi
  "emp-civil-abhis-1": "/faculty/Prof. Abhishek Kumar Ravi.jpg",
  "abhishek.ce24@gmail.com": "/faculty/Prof. Abhishek Kumar Ravi.jpg",
  "abhishek.ce@geckishanganj.ac.in": "/faculty/Prof. Abhishek Kumar Ravi.jpg",
  "prof-abhishek-kumar-ravi": "/faculty/Prof. Abhishek Kumar Ravi.jpg",

  // Prof. Niraj Kumar Nirala
  "emp-civil-niraj-2": "/faculty/Prof. Niraj Kumar Nirala.jpg",
  "niralaniraj94@gmail.com": "/faculty/Prof. Niraj Kumar Nirala.jpg",
  "niraj.ce@geckishanganj.ac.in": "/faculty/Prof. Niraj Kumar Nirala.jpg",
  "prof-niraj-kumar-nirala": "/faculty/Prof. Niraj Kumar Nirala.jpg",

  // Prof. Mukesh Kumar
  "emp-civil-mukes-3": "/faculty/Prof. Mukesh Kumar.jpeg",
  "mukesh5611@gmail.com": "/faculty/Prof. Mukesh Kumar.jpeg",
  "mukesh.ce@geckishanganj.ac.in": "/faculty/Prof. Mukesh Kumar.jpeg",
  "prof-mukesh-kumar": "/faculty/Prof. Mukesh Kumar.jpeg",

  // Prof. Md Nisar Ahmed
  "emp-civil-mdnis-4": "/faculty/Prof. Md Nisar Ahmed.jpg",
  "nisarzhcet@gmail.com": "/faculty/Prof. Md Nisar Ahmed.jpg",
  "nisar.ce@geckishanganj.ac.in": "/faculty/Prof. Md Nisar Ahmed.jpg",
  "prof-md-nisar-ahmed": "/faculty/Prof. Md Nisar Ahmed.jpg",

  // Prof. Rajeev Ranjan (Civil)
  "emp-civil-rajee-5": "/faculty/Prof. Rajeev Ranjan.jpg",
  "ranjanrajeev469@gmail.com": "/faculty/Prof. Rajeev Ranjan.jpg",
  "rajeev.ce@geckishanganj.ac.in": "/faculty/Prof. Rajeev Ranjan.jpg",
  "prof-rajeev-ranjan-civil": "/faculty/Prof. Rajeev Ranjan.jpg",

  // Prof. Biveka Basu
  "emp-civil-bivek-6": "/faculty/Prof. Biveka Basu.jpg",
  "bbiveka@gmail.com": "/faculty/Prof. Biveka Basu.jpg",
  "biveka.ce@geckishanganj.ac.in": "/faculty/Prof. Biveka Basu.jpg",
  "prof-biveka-basu": "/faculty/Prof. Biveka Basu.jpg",

  // =========================================================================
  // 3. MECHANICAL ENGINEERING (ME)
  // =========================================================================
  // Prof. Vikash Kumar
  "emp-mech-vikas-1": "/faculty/Prof. Vikash Kumar.jpg",
  "vikash07332@gmail.com": "/faculty/Prof. Vikash Kumar.jpg",
  "vikash.me@geckishanganj.ac.in": "/faculty/Prof. Vikash Kumar.jpg",
  "prof-vikash-kumar": "/faculty/Prof. Vikash Kumar.jpg",

  // Prof. Vikash Chandra Dinkar
  "emp-mech-vikas-2": "/faculty/Prof. Vikash Chandra Dinkar.jpg",
  "vikashdinkarnitrkl@gmail.com": "/faculty/Prof. Vikash Chandra Dinkar.jpg",
  "vikashchandra.me@geckishanganj.ac.in": "/faculty/Prof. Vikash Chandra Dinkar.jpg",
  "prof-vikash-chandra-dinkar": "/faculty/Prof. Vikash Chandra Dinkar.jpg",

  // Prof. Md Salim Ahmad
  "emp-mech-mdsal-3": "/faculty/Prof. Md Salim Ahmad.jpeg",
  "ahmad.salim85@yahoo.com": "/faculty/Prof. Md Salim Ahmad.jpeg",
  "salim.me@geckishanganj.ac.in": "/faculty/Prof. Md Salim Ahmad.jpeg",
  "prof-md-salim-ahmad": "/faculty/Prof. Md Salim Ahmad.jpeg",

  // Prof. Saket Saurabh
  "emp-mech-saket-4": "/faculty/Prof. Saket Saurabh.jpeg",
  "saket10291@gmail.com": "/faculty/Prof. Saket Saurabh.jpeg",
  "saket.me@geckishanganj.ac.in": "/faculty/Prof. Saket Saurabh.jpeg",
  "prof-saket-saurabh": "/faculty/Prof. Saket Saurabh.jpeg",

  // Prof. Md. Meraj
  "emp-mech-mdmer-5": "/faculty/Prof. Md. Meraj.jpg",
  "md.meraj1221@gmail.com": "/faculty/Prof. Md. Meraj.jpg",
  "meraj.me@geckishanganj.ac.in": "/faculty/Prof. Md. Meraj.jpg",
  "prof-md-meraj": "/faculty/Prof. Md. Meraj.jpg",

  // Prof. Ravi Raushan Kumar
  "emp-mech-ravir-6": "/faculty/Prof. Ravi Raushan Kumar.jpg",
  "raviraushan315@gmail.com": "/faculty/Prof. Ravi Raushan Kumar.jpg",
  "raviraushan.me@geckishanganj.ac.in": "/faculty/Prof. Ravi Raushan Kumar.jpg",
  "prof-ravi-raushan-kumar": "/faculty/Prof. Ravi Raushan Kumar.jpg",

  // =========================================================================
  // 4. ELECTRICAL ENGINEERING (EE)
  // =========================================================================
  // Prof. (Dr) Bhagwan Shree Ram
  "emp-ee-bhagw-1": "/faculty/Prof. (Dr) Bhagwan Shree Ram.jpg",
  "bhagwanshreeram@gmail.com": "/faculty/Prof. (Dr) Bhagwan Shree Ram.jpg",
  "bhagwan62@yahoo.com": "/faculty/Prof. (Dr) Bhagwan Shree Ram.jpg",
  "bhagwan.ee@geckishanganj.ac.in": "/faculty/Prof. (Dr) Bhagwan Shree Ram.jpg",
  "dr-bhagwan-shree-ram": "/faculty/Prof. (Dr) Bhagwan Shree Ram.jpg",

  // Dr. Sumit Raj
  "emp-ee-sumit-3": "/faculty/Dr. Sumit Raj.jpg",
  "sumitraj165@gmail.com": "/faculty/Dr. Sumit Raj.jpg",
  "sumitraj.ee@gmail.com": "/faculty/Dr. Sumit Raj.jpg",
  "sumit.ee@geckishanganj.ac.in": "/faculty/Dr. Sumit Raj.jpg",
  "dr-sumit-raj": "/faculty/Dr. Sumit Raj.jpg",

  // Prof. Kundan Kumar
  "emp-ee-kunda-4": "/faculty/Prof. Kundan Kumar.jpg",
  "kundankrvk@gmail.com": "/faculty/Prof. Kundan Kumar.jpg",
  "kundan.ee@geckishanganj.ac.in": "/faculty/Prof. Kundan Kumar.jpg",
  "prof-kundan-kumar": "/faculty/Prof. Kundan Kumar.jpg",

  // Prof. Dipak Kr Singh
  "emp-ee-dipak-5": "/faculty/Prof. Dipak Kr Singh.jpg",
  "dipaksingh27@gmail.com": "/faculty/Prof. Dipak Kr Singh.jpg",
  "dipak.ee@geckishanganj.ac.in": "/faculty/Prof. Dipak Kr Singh.jpg",
  "prof-dipak-kr-singh": "/faculty/Prof. Dipak Kr Singh.jpg",

  // Prof. Omprakash Kumar
  "emp-ee-ompra-6": "/faculty/Prof. Omprakash Kumar.jpg",
  "apdrii21@gmail.com": "/faculty/Prof. Omprakash Kumar.jpg",
  "omprakash.ee@geckishanganj.ac.in": "/faculty/Prof. Omprakash Kumar.jpg",
  "prof-omprakash-kumar": "/faculty/Prof. Omprakash Kumar.jpg",

  // Prof. Manita Kumari
  "emp-ee-manit-7": "/faculty/Prof. Manita Kumari.jpg",
  "manitakumari202@gmail.com": "/faculty/Prof. Manita Kumari.jpg",
  "manita.ee@geckishanganj.ac.in": "/faculty/Prof. Manita Kumari.jpg",
  "prof-manita-kumari": "/faculty/Prof. Manita Kumari.jpg",

  // Prof. Md Baber Alam
  "emp-ee-mdbab-8": "/faculty/Prof. Md Baber Alam.jpg",
  "alambaber@gmail.com": "/faculty/Prof. Md Baber Alam.jpg",
  "baber.ee@geckishanganj.ac.in": "/faculty/Prof. Md Baber Alam.jpg",
  "prof-md-baber-alam": "/faculty/Prof. Md Baber Alam.jpg",

  // =========================================================================
  // 5. ELECTRONICS & COMMUNICATION ENGINEERING (ECE)
  // =========================================================================
  // Dr. Vikas Kumar
  "emp-ece-vikas-1": "/faculty/Dr. Vikas Kumar.jpg",
  "vikas88226@gmail.com": "/faculty/Dr. Vikas Kumar.jpg",
  "vikas.ece@geckishanganj.ac.in": "/faculty/Dr. Vikas Kumar.jpg",
  "dr-vikas-kumar": "/faculty/Dr. Vikas Kumar.jpg",

  // Prof. Deepak Kumar
  "emp-ece-deepa-2": "/faculty/Prof. Deepak Kumar.jpg",
  "deepak.purnia@gmail.com": "/faculty/Prof. Deepak Kumar.jpg",
  "deepak.ece@geckishanganj.ac.in": "/faculty/Prof. Deepak Kumar.jpg",
  "prof-deepak-kumar": "/faculty/Prof. Deepak Kumar.jpg",

  // Prof. Deva Nand Patel
  "emp-ece-devan-3": "/faculty/Prof. Deva Nand Patel.jpg",
  "devanandnssbp@gmail.com": "/faculty/Prof. Deva Nand Patel.jpg",
  "devanand.ece@geckishanganj.ac.in": "/faculty/Prof. Deva Nand Patel.jpg",
  "prof-deva-nand-patel": "/faculty/Prof. Deva Nand Patel.jpg",

  // Prof. Ozair Ahmad
  "emp-ece-ozair-4": "/faculty/Prof. Ozair Ahmad.jpg",
  "ozair0590@gmail.com": "/faculty/Prof. Ozair Ahmad.jpg",
  "ozair.ece@geckishanganj.ac.in": "/faculty/Prof. Ozair Ahmad.jpg",
  "prof-ozair-ahmad": "/faculty/Prof. Ozair Ahmad.jpg",

  // Prof. Karishma Parween
  "emp-ece-karis-5": "/faculty/Prof. Karishma Parween.jpg",
  "kparween67@gmail.com": "/faculty/Prof. Karishma Parween.jpg",
  "karishma.ece@geckishanganj.ac.in": "/faculty/Prof. Karishma Parween.jpg",
  "prof-karishma-parween": "/faculty/Prof. Karishma Parween.jpg",

  // Prof. Rigvendra Kumar Vardhan
  "emp-ece-rigve-6": "/faculty/Prof. Rigvendra Kumar Vardhan.jpg",
  "rigvendra09.dstte@bihar.gov.in": "/faculty/Prof. Rigvendra Kumar Vardhan.jpg",
  "rigvendra.ece@geckishanganj.ac.in": "/faculty/Prof. Rigvendra Kumar Vardhan.jpg",
  "prof-rigvendra-kumar-vardhan": "/faculty/Prof. Rigvendra Kumar Vardhan.jpg",

  // =========================================================================
  // 6. BASIC SCIENCE & HUMANITIES (BSH)
  // =========================================================================
  // Dr. Sandeep Agarwal (verified .png file on disk)
  "emp-bsh-sande-1": "/faculty/Dr. Sandeep Agarwal.png",
  "sandeepxag@yahoo.co.in": "/faculty/Dr. Sandeep Agarwal.png",
  "sandeep.bsh@geckishanganj.ac.in": "/faculty/Dr. Sandeep Agarwal.png",
  "dr-sandeep-agarwal": "/faculty/Dr. Sandeep Agarwal.png",

  // Dr. Shachi Ranjan Kumar
  "emp-bsh-shach-2": "/faculty/Dr. Shachi Ranjan Kumar.jpg",
  "s.ranjan462@gmail.com": "/faculty/Dr. Shachi Ranjan Kumar.jpg",
  "shachi.bsh@geckishanganj.ac.in": "/faculty/Dr. Shachi Ranjan Kumar.jpg",
  "dr-shachi-ranjan-kumar": "/faculty/Dr. Shachi Ranjan Kumar.jpg",

  // Prof. Nilay Das
  "emp-bsh-nilay-3": "/faculty/Prof. Nilay Das.jpeg",
  "nilay00061@gmail.com": "/faculty/Prof. Nilay Das.jpeg",
  "nilay.bsh@geckishanganj.ac.in": "/faculty/Prof. Nilay Das.jpeg",
  "prof-nilay-das": "/faculty/Prof. Nilay Das.jpeg",

  // Dr. Md Ataur Rahman
  "emp-bsh-mdata-4": "/faculty/Dr. Md Ataur Rahman.jpg",
  "mdarahmanphd@gmail.com": "/faculty/Dr. Md Ataur Rahman.jpg",
  "ataur.bsh@geckishanganj.ac.in": "/faculty/Dr. Md Ataur Rahman.jpg",
  "dr-md-ataur-rahman": "/faculty/Dr. Md Ataur Rahman.jpg",

  // Dr. Minal Vijay
  "emp-bsh-minal-5": "/faculty/Dr. Minal Vijay.jpg",
  "munalvijay281172@gmail.com": "/faculty/Dr. Minal Vijay.jpg",
  "minal.bsh@geckishanganj.ac.in": "/faculty/Dr. Minal Vijay.jpg",
  "dr-minal-vijay": "/faculty/Dr. Minal Vijay.jpg",
};

/**
 * Normalizes any query input (removes excess spaces, lowercases, decodes URI components)
 * and resolves the matching institutional photo path.
 */
export function getLegacyFacultyPhoto(identifier: string | null | undefined): string | null {
  if (!identifier) return null;
  const normalizedKey = decodeURIComponent(identifier).trim().toLowerCase();
  return LEGACY_FACULTY_PHOTO_MAP[normalizedKey] || null;
}