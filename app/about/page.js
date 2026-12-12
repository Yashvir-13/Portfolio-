import { getSettings } from '@/lib/content.js';
import AboutInteractive from '@/components/AboutInteractive';

export const metadata = {
  title: 'About Yashvir Singh',
  description:
    'About Yashvir Singh: computer science researcher, software engineer, photographer, and filmmaker.',
};

export default async function About() {
  const settings = await getSettings();

  const now = new Date();
  const timeString = `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  return (
    <AboutInteractive
      timeString={timeString}
      profilePicUrl={settings.profile_pic_url || ''}
      aboutText={settings.about_text || ''}
      cvUrl={settings.cv_url || ''}
      email={settings.email || 'yashvir.126@gmail.com'}
    />
  );
}
