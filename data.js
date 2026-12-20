const LOCAL_STORAGE_KEY = "hallbite_data";

const defaultData = {
  dishes: [
    {
      id: 1,
      day: "Monday",
      meal: "Breakfast",
      name: "Masala Dosa",
      category: "Veg",
      description: "2 Dosa with coconut chutmney and Hot sambhar",
      image: "https://www.foodiaq.com/wp-content/uploads/2025/06/Dosa.jpg",
      isSpecial: false,
      ratings: [4, 5, 4]
    },
    {
      id: 2,
      day: "Tuesday",
      meal: "Lunch",
      name: "Matar Paneer Pulao with Raita",
      category: "Special(Veg)",
      description: "Fresh Matar Paneer Pulao,with Cucumber Raita , Highly Nutritious",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSyKEI0kTtxBEY6q1Illng0PSsdbTToED0B_tMlactVg&s=10",
      isSpecial: true,
      ratings: [5, 3, 4, 5]
    },
    {
      id: 3,
      day: "Wednesday",
      meal: "Dinner",
      name: "Aloo Baingan with Roti(Plain)",
      category: "Veg" ,
      description: "Baingan Aloo with roti masala sabzi tasty",
      image:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTB479XA-TI0BF4NcYHx6t_LfnfEI72hhS1tkcLl42X2g&s=10",
      isSpecial : false,
      ratings:[2,3,4,1]
    }
    
  ],
  polls: [
    {
      id: 1,
      question: "Sunday ke din ka special kya rakha jaye?",
      options: [
        { text: "Chole Bhature", votes: 20 },
        { text: "Pav Bhaji", votes: 14 },
        { text: "Matar Paneer Pulao", votes: 16 }
      ]
    }
  ],
  feedbacks: [
    {
      id: 1,
      category: "Food Quality", 
      message: "Pulao ke chawal kacche hai.",
      status: "Pending", 
      date: "2026-12-14"
    }
  ]
};

function loadData() {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultData));
    return structuredClone(defaultData);
  }
  return JSON.parse(saved);
}

function saveData(data) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

function getAvgRating(ratings) {
  if (!ratings || ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return (sum / ratings.length).toFixed(1);
}
