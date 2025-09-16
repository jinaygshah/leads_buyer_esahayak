import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { SignInForm } from '@/components/SignInForm';

export default async function SignInPage() {
  const session = await getServerSession(authOptions);
  
  if (session?.user) {
    redirect('/buyers');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-md">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Demo Credentials:</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <div><strong>User:</strong> demo@example.com / password123</div>
          </div>
        </div>
        
        <SignInForm />
      </div>
    </div>
  );
}