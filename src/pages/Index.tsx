import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertTriangle } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [mine, setMine] = useState('Bingham Mine Project, Utah');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userId && password && mine) {
      navigate('/control-panel');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <h1 className="mb-2 font-mono text-4xl font-bold tracking-tight text-foreground">
            MINNAWEB
          </h1>
          <p className="font-mono text-sm uppercase tracking-widest text-primary">
            Emergency Response System
          </p>
          <div className="mx-auto mt-4 flex items-center justify-center gap-2 text-warning">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-mono text-xs font-bold">AUTHORIZED ACCESS ONLY</span>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 rounded-sm border-2 border-border bg-card p-6">
          <div className="space-y-2">
            <Label htmlFor="userId" className="font-mono text-sm uppercase tracking-wider text-foreground">
              User ID
            </Label>
            <Input
              id="userId"
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="border-border bg-input font-mono text-foreground"
              placeholder="Enter User ID"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-mono text-sm uppercase tracking-wider text-foreground">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-border bg-input font-mono text-foreground"
              placeholder="Enter Password"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mine" className="font-mono text-sm uppercase tracking-wider text-foreground">
              Active Mine/Zone
            </Label>
            <Input
              id="mine"
              type="text"
              value={mine}
              onChange={(e) => setMine(e.target.value)}
              className="border-border bg-input font-mono text-foreground"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-primary font-mono text-sm font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            Access Control Panel
          </Button>
        </form>

        <div className="space-y-2 border-t border-border pt-6 text-center">
          <p className="font-mono text-xs text-muted-foreground">Worker Interface Access</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/worker/minalloon-001')}
              className="flex-1 border-border font-mono text-xs"
            >
              Minalloon 001
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/worker/minalloon-002')}
              className="flex-1 border-border font-mono text-xs"
            >
              Minalloon 002
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/worker/minalloon-003')}
              className="flex-1 border-border font-mono text-xs"
            >
              Minalloon 003
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
