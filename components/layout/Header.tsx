import Navigation from './Navigation';

export default function Header(): React.ReactElement {
  return (
    <header className="sticky top-0 z-50">
      <Navigation />
    </header>
  );
}
