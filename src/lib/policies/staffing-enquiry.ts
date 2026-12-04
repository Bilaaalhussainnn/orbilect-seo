export const isStaffingService = (service: string) => service === "Dedicated Offshore Staffing" || /Staffing$/.test(service);
