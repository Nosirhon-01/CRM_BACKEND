/**
 * SMS templates for Eskiz API.
 * These templates must be registered and approved in the Eskiz cabinet.
 */
export const SMS_TEMPLATES = {
  WELCOME_MESSAGE: (login: string, password: string) => 
    `NajotEdu kabinetingiz https://najotedu.softwareengineer.uz/login. Login: ${login} Parol: ${password}`,

  OTP_MESSAGE: (code: string) => 
    `Fixoo platformasida parolingizni tiklash uchun tasdiqlash kodi: ${code}. Kodni hech kimga bermang!`,
};
