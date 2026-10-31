const express = require('express');
const router = express.Router();

const rewardsRoutes = require('./rewardsRoutes');

// ── Health check ──
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Public rewards config (must be BEFORE the '/' catch-all mounts) ──
router.use('/rewards', rewardsRoutes);

// ── Route modules ──
const widgetRoutes = require('./widgetRoutes');
const submissionRoutes = require('./submissionRoutes');
const userRoutes = require('./userRoutes');
const userPrefsRoutes = require('./userPrefsRoutes');
const pointRoutes = require('./pointRoutes');
const adminRoutes = require('./adminRoutes');
const adminLearningRoutes = require('./adminLearningRoutes');
const learningToolsRoutes = require('./learningToolsRoutes');
const learningMetaRoutes = require('./learningMetaRoutes');
const learnerInsightsRoutes = require('./learnerInsightsRoutes');
const installRoutes = require('./installRoutes');
const settingRoutes = require('./settingRoutes');
const learningRoutes = require('./learningRoutes');
const taskRoutes = require('./taskRoutes');
const winRoutes = require('./winRoutes');
const mediaRoutes = require('./mediaRoutes');
const questionBankRoutes = require('./questionBankRoutes');
const vocabularyRoutes = require('./vocabularyRoutes');
const storyRoutes = require('./storyRoutes');
const gamificationRoutes = require('./gamificationRoutes');
const adminGameSettingsRoutes = require('./adminGameSettingsRoutes');
const adminGamificationConfigRoutes = require('./adminGamificationConfigRoutes');
const userGamificationRoutes = require('./userGamificationRoutes');

// ── These were lost in the Chat Block A7 rewrite — RESTORED: ──
const languageRoutes = require('./languageRoutes');
const adminLanguageRoutes = require('./adminLanguageRoutes');
const socialRoutes = require('./socialRoutes');
const pushRoutes = require('./pushRoutes');
const adminNotificationRoutes = require('./adminNotificationRoutes');
const adminEmailRoutes = require('./adminEmailRoutes');
const adminIntegrationRoutes = require('./adminIntegrationRoutes');
const authOAuthRoutes = require('./authOAuthRoutes');
const authSmsRoutes = require('./authSmsRoutes');
const user2faRoutes = require('./user2faRoutes');
const admin2faRoutes = require('./admin2faRoutes');
const passwordResetRoutes = require('./passwordResetRoutes');
const notificationRoutes = require('./notificationRoutes');
const userNotificationRoutes = require('./userNotificationRoutes');
const blockRoutes = require('./blockRoutes');
const adminAssignmentRoutes = require('./adminAssignmentRoutes');

const aiRoutes = require('./aiRoutes');
const paymentRoutes = require('./paymentRoutes');
const subscriptionRoutes = require('./subscriptionRoutes');
const manualPaymentRoutes = require('./manualPaymentRoutes');
const supportRoutes = require('./supportRoutes');
const marketplaceRoutes = require('./marketplaceRoutes');
const marketplaceAdminRoutes = require('./admin/marketplaceAdminRoutes');
const marketplaceLessonRoutes = require('./admin/marketplaceLessonRoutes');
const uploadRoutes = require('./uploadRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const homeSummaryRoutes = require('./homeSummaryRoutes');
const chatRoutes = require('./chatRoutes');
const adminChatRoutes = require('./adminChatRoutes');
const roleplayRoutes = require('./roleplayRoutes');
const schoolRoutes = require('./school');
const adventureRoutes = require('./adventure');

// ═══════════════════════════════════════════════════════
// MOUNT ROUTES
// ═══════════════════════════════════════════════════════

// Private Level 2 development content and authenticated media.
const developmentLearning = require('../middleware/developmentLearning').createDevelopmentLearning({
  config: require('../config/developmentLearning.json'),
  tokenGuard: require('../services/tokenGuard'),
  jwt: require('jsonwebtoken'), secret: process.env.JWT_SECRET,
});
router.use(['/learning', '/practice', '/guidebook', '/legendary'], developmentLearning.middleware);
router.get('/learning/development-audio/:variant/:key.mp3', developmentLearning.audio);

// Widgets & marketplace
router.use('/widgets', widgetRoutes);
router.use('/submissions', submissionRoutes);
router.use('/installs', installRoutes);
router.use('/points', pointRoutes);

// Users & auth
router.use('/users', userRoutes);
router.use('/user', userPrefsRoutes);
router.use('/auth', passwordResetRoutes);   // forgot/reset password

// Settings / tasks / wins / media
router.use('/settings', settingRoutes);
router.use('/tasks', taskRoutes);
router.use('/wins', winRoutes);
router.use('/media', mediaRoutes);

// Learning — user
router.use('/learning/gem-store', require('./gemStoreRoutes'));
router.use('/learning/review', require('./vocabReviewRoutes'));
// Which language course a learner studies (enrolled list, enroll + make active, activate, leave).
// This file existed but was never mounted, so no course choice was ever saved on the server.
router.use('/enrollment', require('./enrollRoutes'));
router.use('/onboarding', require('./onboardingRoutes')); // school status, level test, weekly word goal
router.use('/clips', require('./clipRoutes'));
router.use('/learning', require('./unitStoryRoutes'));
router.use('/learning', learningRoutes);
router.use('/learning', pushRoutes);
router.use('/learning', require('./learning-aliases'));
router.use('/learning', require('./radioRoutes')); // /learning/radio/episodes/:id, :id/progress, :id/complete
router.use('/home-summary', homeSummaryRoutes);        // /learning/push/register, /status

// Learning — admin
router.use('/admin/clips', require('./adminClipRoutes'));
router.use('/admin/clips/pipeline', require('./adminClipPipelineRoutes'));
router.use('/admin/learning/questions', questionBankRoutes);
router.use('/admin/learning/vocabulary', vocabularyRoutes);
router.use('/admin/learning/stories', storyRoutes);
router.use('/admin/learning', learningToolsRoutes);
router.use('/admin/learning', learningMetaRoutes);
router.use('/admin/learning', adminLearningRoutes);

// Insights (admin)
router.use('/admin/insights', learnerInsightsRoutes);

// Gamification (admin)
router.use('/gamification', userGamificationRoutes);   // user-facing (auth only)
router.use('/admin/gamification', gamificationRoutes);
router.use('/admin/game-settings', adminGameSettingsRoutes);
router.use('/admin/gamification-config', adminGamificationConfigRoutes);

// Notifications (push)
router.use('/admin/notifications', adminNotificationRoutes);
router.use('/admin/email', adminEmailRoutes);
router.use('/admin/integrations', adminIntegrationRoutes);
router.use('/auth/qr', require('./qrLoginRoutes'));
router.use('/auth', authOAuthRoutes);
router.use('/auth/sms', authSmsRoutes);
router.use('/2fa', user2faRoutes);
router.use('/admin/notifications', notificationRoutes);   // legacy alias if any
// Staff inbox: retain the staff role/2FA gate and the same per-user ownership checks.
router.use('/admin/me/profile', require('./adminProfileRoutes'));
router.use('/admin/me/notifications', require('../middleware/auth'), require('../middleware/admin'), userNotificationRoutes);
router.use('/notifications', userNotificationRoutes);     // user inbox (bell)
router.use('/users', blockRoutes);                        // block / unblock

// i18n
router.use('/i18n', languageRoutes);
router.use('/admin/i18n', adminLanguageRoutes);

// Social
router.use('/social', socialRoutes);

// 2FA
router.use('/admin/2fa', admin2faRoutes);

// AI Content Assist
// Roleplay provider keys/models use the encrypted configuration API, separate from legacy generators.
router.use('/admin/ai/providers', require('./aiSettingsRoutes'));
router.use('/admin/ai', aiRoutes);
router.use('/admin/upload', uploadRoutes);
router.use('/admin/dashboard', dashboardRoutes);

// Payments
router.use('/payments', paymentRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payment-methods', manualPaymentRoutes);
router.use('/support', supportRoutes);
router.use('/marketplace', marketplaceRoutes);
router.use("/library", require("./userBooksRoutes")); // a learner own uploaded books
// Lesson + creator routes first so teachers pass the soft creator middleware,
// then admin-only routes (approve / settings / earnings) behind strict adminOnly.
router.use('/admin/marketplace', marketplaceLessonRoutes);
router.use('/admin/marketplace', marketplaceAdminRoutes);

// Roleplay
router.use('/practice', roleplayRoutes);

// Chat
router.use('/chat', chatRoutes);
router.use('/admin/chat', adminChatRoutes);

// Adventure game (new track)
router.use('/adventure', adventureRoutes.user);
router.use('/admin/adventure', adventureRoutes.admin);

// School curriculum (new track)
router.use('/admin/curriculum', schoolRoutes.admin);
router.use('/admin/curriculum/skills', schoolRoutes.skillAdmin);
router.use('/admin/curriculum/items', schoolRoutes.itemAdmin);
router.use('/admin/curriculum/assessments', schoolRoutes.assessmentAdmin);
router.use('/admin/curriculum/workflow', require('./school/workflowRoutes'));
router.use('/admin/schools', require('./school/schoolAdminRoutes'));
router.use('/teacher', require('./school/teacherRoutes'));
// Student-facing school endpoints
router.use('/school', schoolRoutes.public);

// Generic admin (must be last among /admin/* routes)
router.use('/admin/radio', require('./adminRadioRoutes'));
router.use('/admin/roleplay', require('./adminRoleplayRoutes'));
router.use('/admin/guidebooks', require('./adminGuidebookRoutes'));
router.use('/admin/legal', require('./adminLegalRoutes'));
router.use('/admin/ai', require('./aiSettingsRoutes'));
// Agent Office (mounted before /admin so adminRoutes' gate doesn't run first)
const agentOffice = require('./agentOfficeRoutes');
router.use('/internal/agent-office', agentOffice.internal);
router.use('/admin/agent-office', agentOffice.admin);
router.use('/admin', adminRoutes);
router.use('/', require('./practiceRoutes'));
router.use('/', require('./matchMadnessRoutes'));
router.use('/', require('./sideQuestRoutes'));
router.use('/', require('./radioRoutes'));

router.use('/admin/assignments', adminAssignmentRoutes);

module.exports = router;
