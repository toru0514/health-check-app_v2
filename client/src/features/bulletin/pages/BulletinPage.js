import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useBulletins } from '../hooks/useBulletins';
import { useEditBulletinForm } from '../hooks/useEditBulletinForm';
import { useMemberNames } from '../../members/hooks/useMemberNames';

import { BulletinForm } from '../components/BulletinForm';
import { BulletinList } from '../components/BulletinList';

export const BulletinPage = () => {
  const navigate = useNavigate();
  const names = useMemberNames();

  const {
    bulletins,
    fetchBulletins,
    deleteBulletin,
    updateCheckStatus,
  } = useBulletins();

  const {
    editBulletinId,
    editForm,
    handleEditClick,
    handleEditChange,
    handleEditSubmit,
    handleCancelEdit,
  } = useEditBulletinForm(fetchBulletins);

  useEffect(() => {
    fetchBulletins();
  }, [fetchBulletins]);

  const handleMarkAsRead = async (id, name, checked) => {
    await updateCheckStatus(id, name, checked);
  };

  return (
    <div style={{ padding: 20 }}>
      <button
        className="back-btn"
        onClick={() => navigate('/')}
        style={{ marginBottom: 20 }}
      >
        ← 戻る
      </button>

      <h2>📢 掲示板</h2>

      <BulletinForm names={names} onPost={fetchBulletins} />

      <BulletinList
        bulletins={bulletins}
        names={names}
        onMarkAsRead={handleMarkAsRead}
        onEditClick={handleEditClick}
        onDeleteClick={deleteBulletin}
        editBulletinId={editBulletinId}
        editForm={editForm}
        onEditChange={handleEditChange}
        onEditSubmit={handleEditSubmit}
        onCancelEdit={handleCancelEdit}
      />
    </div>
  );
};

export default BulletinPage;
