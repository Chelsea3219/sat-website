


export const businessHours = [
    {
        daysOfWeek: [1, 2, 3, 4],  // Monday - Thrusday 
        startTime: "13:00:00",
        endTime: "22:00:00",
    },
    {
        daysOfWeek: [5], // Friday 
        startTime: "13:00:00",
        endTime: "18:00:00",
    },
    {
        daysOfWeek: [0], // Sunday 
        startTime: "09:00:00",
        endTime: "20:00:00",
    },
];


export const dayBusinessHours = (day: number) => {
    switch (day) {
        case 0: // Sunday
            return { startTime: "09:00:00", endTime: "20:00:00", };
        case 1:
        case 2:
        case 3:
        case 4:
            return {
                startTime: "13:00:00",
                endTime: "22:00:00",
            };
        case 5: // Friday
            return { startTime: "13:00:00", endTime: "18:00:00", };
        default: // Saturday
            return null;
    }
};



