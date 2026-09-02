export interface Faculty {
  id: string;
  name: string;
  designation: string;
  email: string;
  phone: string;
  image: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  hod: {
    name: string;
    email: string;
    phone: string;
  };
  faculty: Faculty[];
  labs: string[];
  clubs: string[];
  placements: {
    averagePackage: string;
    highestPackage: string;
    topRecruiters: string[];
  };
  achievements: string[];
}

export interface Club {
  id: string;
  name: string;
  category: string;
  description: string;
  coordinator: string;
  image: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Freshers' | 'Sports Meet' | 'Teachers Day' | 'Induction';
  imageUrl: string;
  date: string;
}