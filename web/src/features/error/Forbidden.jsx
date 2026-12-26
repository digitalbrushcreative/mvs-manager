import { useNavigate } from 'react-router-dom';
import { Button, EmptyState } from '../../design-system';
import { PageContainer } from '../../components/PageContainer/PageContainer';

export function ForbiddenPage() {
  const navigate = useNavigate();
  return (
    <PageContainer>
      <EmptyState
        title="Not authorised"
        description="Your account doesn't have access to this page."
        action={
          <Button variant="secondary" onClick={() => navigate('/auth/login')}>
            Back to sign in
          </Button>
        }
      />
    </PageContainer>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <PageContainer>
      <EmptyState
        title="Page not found"
        description="The link you followed doesn't lead anywhere — try the navigation above."
        action={
          <Button variant="secondary" onClick={() => navigate('/')}>
            Go home
          </Button>
        }
      />
    </PageContainer>
  );
}
