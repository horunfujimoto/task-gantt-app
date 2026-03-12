import UserManager from '../../components/Admin/UserManager';

export default function UsersPage() {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">ユーザー管理</h2>
      <UserManager />
    </div>
  );
}
