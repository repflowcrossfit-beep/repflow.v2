import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

export const SupabaseTest: React.FC = () => {
  const { user } = useAuth();
  const [testResult, setTestResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setTestResult('');
    
    try {
      // Test 1: Check authentication
      console.log('Testing authentication...');
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        setTestResult(`Auth Error: ${authError.message}`);
        return;
      }
      
      if (!authUser) {
        setTestResult('No authenticated user found');
        return;
      }
      
      console.log('User authenticated:', authUser.id);
      
      // Test 2: Try to insert a test plan
      console.log('Testing plan insertion...');
      const testPlan = {
        name: `Test Plan ${Date.now()}`,
        description: 'This is a test plan created from debug component',
        weeks: 4,
        target_days: 3,
        difficulty: 'Scaled',
        is_public: false,
        created_by: authUser.id
        // No incluimos organization_id para evitar problemas con RLS
      };
      
      const { data, error } = await supabase
        .from('plans')
        .insert(testPlan)
        .select()
        .single();
      
      if (error) {
        console.error('Insert error:', error);
        setTestResult(`Insert Error: ${error.message}\nCode: ${error.code}\nDetails: ${error.details}`);
        return;
      }
      
      console.log('Plan inserted successfully:', data);
      setTestResult(`Success! Plan created with ID: ${data.id}`);
      
    } catch (error: any) {
      console.error('Test error:', error);
      setTestResult(`Unexpected Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testTableAccess = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('plans')
        .select('count')
        .limit(1);
      
      if (error) {
        setTestResult(`Table Access Error: ${error.message}`);
      } else {
        setTestResult(`Table access successful. Current plans count: ${data?.length || 0}`);
      }
    } catch (error: any) {
      setTestResult(`Unexpected Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Please log in first to test Supabase connection</div>;
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Supabase Connection Test</h2>
      
      <div className="mb-4">
        <p><strong>Authenticated User:</strong> {user.email}</p>
        <p><strong>User ID:</strong> {user.id}</p>
      </div>
      
      <div className="space-y-3 mb-4">
        <Button 
          onClick={testTableAccess} 
          disabled={loading}
          variant="secondary"
        >
          {loading ? 'Testing...' : 'Test Table Access'}
        </Button>
        
        <Button 
          onClick={testConnection} 
          disabled={loading}
          variant="primary"
        >
          {loading ? 'Testing...' : 'Test Plan Creation'}
        </Button>
      </div>
      
      {testResult && (
        <div className="p-4 bg-gray-100 rounded border">
          <h3 className="font-semibold mb-2">Test Result:</h3>
          <pre className="whitespace-pre-wrap text-sm">{testResult}</pre>
        </div>
      )}
    </div>
  );
};
