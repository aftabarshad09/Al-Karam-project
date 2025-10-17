import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from './ShopContext'; // Fixed import path
import { useNavigate } from 'react-router-dom';
import { 
  doc, 
  getDoc, 
  updateDoc, 
  setDoc,
  collection,
  query,
  where,
  getDocs 
} from 'firebase/firestore';
import { 
  updatePassword, 
  reauthenticateWithCredential, 
  EmailAuthProvider,
  updateProfile 
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../../firebase'; // Now this will work
import '../style/profile.css';

const Profile = () => {
  const { currentUser } = useAuth();
  const { cart, wishlist } = useShop();
  const navigate = useNavigate();
  
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Fetch user data and orders
  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserData(data);
            setFormData({
              firstName: data.firstName || '',
              lastName: data.lastName || '',
              phone: data.phone || '',
              address: data.address || '',
              city: data.city || '',
              postalCode: data.postalCode || ''
            });
          } else {
            // Create user document if it doesn't exist
            const userData = {
              firstName: currentUser.displayName?.split(' ')[0] || '',
              lastName: currentUser.displayName?.split(' ')[1] || '',
              email: currentUser.email,
              phone: '',
              address: '',
              city: '',
              postalCode: '',
              photoURL: currentUser.photoURL || '',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await setDoc(doc(db, 'users', currentUser.uid), userData);
            setUserData(userData);
            setFormData(userData);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    const fetchUserOrders = async () => {
      if (currentUser) {
        setOrdersLoading(true);
        try {
          const ordersQuery = query(
            collection(db, 'orders'),
            where('userId', '==', currentUser.uid)
          );
          const ordersSnapshot = await getDocs(ordersQuery);
          const ordersData = ordersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setOrders(ordersData);
        } catch (error) {
          console.error('Error fetching orders:', error);
        } finally {
          setOrdersLoading(false);
        }
      }
    };

    fetchUserData();
    fetchUserOrders();
  }, [currentUser]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      // Upload image to Firebase Storage
      const imageRef = ref(storage, `profile-images/${currentUser.uid}`);
      const snapshot = await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Update user profile with new photo URL
      await updateProfile(currentUser, {
        photoURL: downloadURL
      });

      // Update user document in Firestore
      await updateDoc(doc(db, 'users', currentUser.uid), {
        photoURL: downloadURL,
        updatedAt: new Date().toISOString()
      });

      setUserData(prev => ({ ...prev, photoURL: downloadURL }));
      alert('Profile picture updated successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        ...formData,
        updatedAt: new Date().toISOString()
      });
      
      // Update display name if changed
      if (formData.firstName || formData.lastName) {
        await updateProfile(currentUser, {
          displayName: `${formData.firstName} ${formData.lastName}`.trim()
        });
      }

      setUserData(formData);
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert('Password should be at least 6 characters long');
      return;
    }

    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        passwordData.currentPassword
      );
      
      await reauthenticateWithCredential(currentUser, credential);
      
      // Update password
      await updatePassword(currentUser, passwordData.newPassword);
      
      alert('Password updated successfully!');
      setShowPasswordReset(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error updating password:', error);
      if (error.code === 'auth/wrong-password') {
        alert('Current password is incorrect!');
      } else {
        alert('Error updating password. Please try again.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and account settings</p>
      </div>

      <div className="profile-content">
        <div className="profile-main">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-card-header">
              <h2>Personal Information</h2>
              {!editing && (
                <button 
                  className="btn-edit"
                  onClick={() => setEditing(true)}
                >
                  <i className="fas fa-edit"></i>
                  Edit Profile
                </button>
              )}
            </div>

            <div className="profile-info">
              {/* Profile Image Section */}
              <div className="profile-image-section">
                <div className="profile-image-container">
                  <img 
                    src={userData?.photoURL || currentUser?.photoURL || '/default-avatar.png'} 
                    alt="Profile" 
                    className="profile-image"
                  />
                  <div className="image-upload-overlay">
                    <label htmlFor="profile-image-upload" className="image-upload-btn">
                      <i className="fas fa-camera"></i>
                      {uploading ? 'Uploading...' : 'Change Photo'}
                    </label>
                    <input
                      id="profile-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      style={{ display: 'none' }}
                    />
                  </div>
                </div>
              </div>

              {editing ? (
                <div className="edit-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="Enter your first name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Enter your last name"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={currentUser?.email}
                      disabled
                      className="disabled-input"
                    />
                    <small>Email cannot be changed</small>
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Address *</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your complete address"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Enter your city"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Postal Code *</label>
                      <input
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        placeholder="Enter postal code"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button 
                      type="button"
                      className="btn-cancel"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="button"
                      className="btn-save"
                      onClick={handleSave}
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="view-info">
                  <div className="info-row">
                    <span className="info-label">Name:</span>
                    <span className="info-value">
                      {userData?.firstName} {userData?.lastName}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Email:</span>
                    <span className="info-value">{currentUser?.email}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Phone:</span>
                    <span className="info-value">
                      {userData?.phone || 'Not provided'}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Address:</span>
                    <span className="info-value">
                      {userData?.address || 'Not provided'}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">City:</span>
                    <span className="info-value">
                      {userData?.city || 'Not provided'}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Postal Code:</span>
                    <span className="info-value">
                      {userData?.postalCode || 'Not provided'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Orders History */}
          <div className="profile-card">
            <div className="profile-card-header">
              <h2>Order History</h2>
            </div>
            <div className="orders-section">
              {ordersLoading ? (
                <div className="loading">Loading orders...</div>
              ) : orders.length > 0 ? (
                <div className="orders-list">
                  {orders.slice(0, 5).map(order => (
                    <div key={order.id} className="order-item">
                      <div className="order-info">
                        <h4>Order #{order.orderNumber}</h4>
                        <p>Date: {formatDate(order.createdAt)}</p>
                        <p>Status: <span className={`status ${order.status}`}>{order.status}</span></p>
                      </div>
                      <div className="order-total">
                        PKR {order.total?.toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {orders.length > 5 && (
                    <button 
                      className="btn-view-all"
                      onClick={() => navigate('/orders')}
                    >
                      View All Orders
                    </button>
                  )}
                </div>
              ) : (
                <div className="no-orders">
                  <i className="fas fa-shopping-bag"></i>
                  <p>No orders yet</p>
                  <button 
                    className="btn-primary"
                    onClick={() => navigate('/products')}
                  >
                    Start Shopping
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="profile-sidebar">
          {/* Account Summary */}
          <div className="sidebar-card">
            <h3>Account Summary</h3>
            <div className="summary-stats">
              <div className="stat-item">
                <i className="fas fa-shopping-cart"></i>
                <div>
                  <span className="stat-number">{cart.length}</span>
                  <span className="stat-label">Items in Cart</span>
                </div>
              </div>
              <div className="stat-item">
                <i className="fas fa-heart"></i>
                <div>
                  <span className="stat-number">{wishlist.length}</span>
                  <span className="stat-label">Wishlist Items</span>
                </div>
              </div>
              <div className="stat-item">
                <i className="fas fa-box"></i>
                <div>
                  <span className="stat-number">{orders.length}</span>
                  <span className="stat-label">Total Orders</span>
                </div>
              </div>
            </div>
          </div>

          {/* Account Security */}
          <div className="sidebar-card">
            <h3>Account Security</h3>
            <div className="security-info">
              <div className="security-item">
                <i className="fas fa-shield-alt"></i>
                <span>Email Verified: {currentUser?.emailVerified ? 'Yes' : 'No'}</span>
              </div>
              <div className="security-item">
                <i className="fas fa-user-clock"></i>
                <span>Member since: {formatDate(currentUser?.metadata.creationTime)}</span>
              </div>
            </div>
            
            <div className="security-actions">
              <button 
                className="btn-security"
                onClick={() => setShowPasswordReset(true)}
              >
                <i className="fas fa-key"></i>
                Change Password
              </button>
              <button 
                className="btn-logout"
                onClick={handleLogout}
              >
                <i className="fas fa-sign-out-alt"></i>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {showPasswordReset && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Change Password</h3>
              <button 
                className="modal-close"
                onClick={() => setShowPasswordReset(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handlePasswordReset} className="password-form">
              <div className="form-group">
                <label>Current Password *</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter current password"
                />
              </div>
              <div className="form-group">
                <label>New Password *</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter new password"
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Confirm new password"
                />
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowPasswordReset(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-save"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;