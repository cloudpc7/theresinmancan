import { renderWithProviders, screen, expectNoA11yViolations } from '@test-utils';
import Card from '../components/Card.jsx';

const TITLE = 'Plan';

test('renders an article with its title as an h3 by default', () => {
  renderWithProviders(<Card title={TITLE}>Body text</Card>);
  expect(screen.getByRole('article')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 3, name: TITLE })).toBeInTheDocument();
});

test('respects headingLevel', () => {
  renderWithProviders(<Card title={TITLE} headingLevel={2}>Body</Card>);
  expect(screen.getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument();
});

test('renders media, children and footer', () => {
  renderWithProviders(
    <Card title={TITLE} media={<img src="/a.png" alt="Cover" />} footer={<span>Footer note</span>}>
      Body text
    </Card>,
  );
  expect(screen.getByRole('img', { name: 'Cover' })).toBeInTheDocument();
  expect(screen.getByText('Body text')).toBeInTheDocument();
  expect(screen.getByText('Footer note')).toBeInTheDocument();
});

test('omits the heading when there is no title', () => {
  renderWithProviders(<Card>Body only</Card>);
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

test('is named after its title', () => {
  renderWithProviders(<><Card title={TITLE}>One</Card><Card title="Other">Two</Card></>);
  expect(screen.getByRole('article', { name: TITLE })).toHaveTextContent('One');
  expect(screen.getByRole('article', { name: 'Other' })).toHaveTextContent('Two');
});

test('has no accessibility violations', async () => {
  const { container } = renderWithProviders(<Card title={TITLE}>Body</Card>);
  await expectNoA11yViolations(container);
});