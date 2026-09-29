# Ownership Map

Every backend file has **one** owning agent (generated and checked: the generator fails if a file has no owner). The owner reviews and fixes changes there; other agents ask via an issue.

### `f01-accounts-security`
`routes/admin2faRoutes.js`, `routes/authOAuthRoutes.js`, `routes/authSmsRoutes.js`, `routes/blockRoutes.js`, `routes/passwordResetRoutes.js`, `routes/profileRoutes.js`, `routes/user2faRoutes.js`, `routes/userPrefsRoutes.js`, `routes/userRoutes.js`, `services/admin2faService.js`, `services/appleOAuthService.js`, `services/blockService.js`, `services/googleOAuthService.js`, `services/keyVault.js`, `services/recaptchaService.js`, `services/smsService.js`, `services/tokenGuard.js`, `services/user2faService.js`, `services/userService.js`, `middleware/admin.js`, `middleware/adminOnly.js`, `middleware/auth.js`, `middleware/contentRole.js`, `middleware/rateLimiter.js`, `middleware/recaptcha.js`, `controllers/userController.js`

### `f02-language-learning`
`routes/courseTreeRoutes.js`, `routes/enrollRoutes.js`, `routes/homeSummaryRoutes.js`, `routes/languageRoutes.js`, `routes/learnerInsightsRoutes.js`, `routes/learning-aliases.js`, `routes/learningMediaRoutes.js`, `routes/learningMetaRoutes.js`, `routes/learningRoutes.js`, `routes/learningToolsRoutes.js`, `routes/questionBankRoutes.js`, `routes/vocabularyRoutes.js`, `middleware/contentAccess.js`

### `f03-content-studio`
`routes/adminAssignmentRoutes.js`, `routes/adminGuidebookRoutes.js`, `routes/adminLanguageRoutes.js`, `routes/adminLearningRoutes.js`, `routes/aiLeaseRoutes.js`, `routes/aiRoutes.js`, `routes/aiSettingsRoutes.js`, `services/aiConfig.js`, `services/aiService.js`, `services/assignmentService.js`, `middleware/creator.js`

### `f04-review-srs`
`routes/vocabReviewRoutes.js`, `services/vocabReviewService.js`, `services/school/srsService.js`

### `f05-practice`
`routes/adminRadioRoutes.js`, `routes/adminRoleplayRoutes.js`, `routes/adminSpeakingRoutes.js`, `routes/practiceRoutes.js`, `routes/radioRoutes.js`, `routes/roleplayRoutes.js`, `routes/speakingRoutes.js`, `routes/storyRoutes.js`, `routes/submissionRoutes.js`, `controllers/submissionController.js`

### `f06-economy-gamification`
`routes/adminGameSettingsRoutes.js`, `routes/adminGamificationConfigRoutes.js`, `routes/gamificationRoutes.js`, `routes/gemStoreRoutes.js`, `routes/leagueRoutes.js`, `routes/matchMadnessRoutes.js`, `routes/pointRoutes.js`, `routes/rewardsRoutes.js`, `routes/userGamificationRoutes.js`, `routes/winRoutes.js`, `services/heartsService.js`, `services/leagueService.js`, `services/pointService.js`, `services/xpService.js`, `controllers/pointController.js`

### `f08-adventure`
`routes/sideQuestRoutes.js`

### `f09-marketplace-payments`
`routes/marketplaceRoutes.js`, `routes/paymentRoutes.js`, `services/connectService.js`, `services/entitlementService.js`, `services/marketplaceService.js`, `services/paymentService.js`

### `f10-chat-social`
`routes/adminChatRoutes.js`, `routes/chatRoutes.js`, `routes/socialRoutes.js`, `services/chatService.js`, `sockets/chatSocket.js`

### `f11-notifications`
`routes/adminEmailRoutes.js`, `routes/adminNotificationRoutes.js`, `routes/notificationRoutes.js`, `routes/pushRoutes.js`, `routes/userNotificationRoutes.js`, `services/emailSettingsService.js`, `services/emailTemplateService.js`, `services/mailService.js`, `services/notificationScheduler.js`, `services/notificationService.js`, `services/pushService.js`

### `f12-i18n-design`
`routes/adminLegalRoutes.js`, `routes/legalRoutes.js`, `services/translateService.js`

### `f13-hear-it`
`routes/adminClipRoutes.js`, `routes/clipRoutes.js`

### `f14-daybook-life`
`routes/taskRoutes.js`, `routes/widgetRoutes.js`, `services/widgetService.js`, `controllers/widgetController.js`

### `f15-admin-ops`
`routes/adminIntegrationRoutes.js`, `routes/adminRoutes.js`, `routes/agentOfficeRoutes.js`, `routes/dashboardRoutes.js`, `routes/installRoutes.js`, `routes/mediaRoutes.js`, `routes/settingRoutes.js`, `routes/staticRoutes.js`, `routes/uploadRoutes.js`, `services/adminService.js`, `services/agentOfficeService.js`, `middleware/errorHandler.js`, `controllers/adminController.js`, `controllers/settingController.js`

### `owner-api`
`routes/index.js`, `middleware/validate.js`, `routes/school/index.js`

### `school-assessment-designer`
`routes/school/assessmentAdminRoutes.js`, `routes/school/itemAdminRoutes.js`, `services/school/assessmentService.js`, `services/school/itemService.js`, `services/school/templateService.js`

### `school-classes-enrollment`
`services/school/studentService.js`

### `school-curriculum-architect`
`routes/school/curriculumAdminRoutes.js`, `routes/school/curriculumPublicRoutes.js`, `routes/school/schoolAdminRoutes.js`, `services/school/curriculumService.js`, `services/school/schoolService.js`

### `school-mastery-analytics`
`services/school/userHistoryService.js`

### `school-skill-graph`
`routes/school/skillAdminRoutes.js`, `services/school/skillBulkImportService.js`, `services/school/skillService.js`

### `school-teacher-tools`
`routes/school/teacherRoutes.js`

### `school-workflow-publisher`
`routes/school/workflowRoutes.js`, `services/school/bulkImportService.js`, `services/school/workflowService.js`

## UI pages (admin and web)
Pages follow the feature agent of the folder they sit in:

| Folder | Agent |
|---|---|
| `adventure/` | `f08-adventure` |
| `agents/` | `f15-admin-ops` |
| `ai/` | `f03-content-studio` |
| `auth/` | `f01-accounts-security` |
| `chat/` | `f10-chat-social` |
| `content/` | `f03-content-studio` |
| `curriculum/` | `f07-school-curriculum` |
| `docs/` | `f15-admin-ops` |
| `gamification/` | `f06-economy-gamification` |
| `i18n/` | `f12-i18n-design` |
| `integrations/` | `f15-admin-ops` |
| `learning/` | `f02-language-learning` |
| `legal/` | `f12-i18n-design` |
| `marketplace/` | `f09-marketplace-payments` |
| `notifications/` | `f11-notifications` |
| `onboarding/` | `f02-language-learning` |
| `payments/` | `f09-marketplace-payments` |
| `practice/` | `f05-practice` |
| `profile/` | `f01-accounts-security` |
| `review/` | `f04-review-srs` |
| `roleplay/` | `f05-practice` |
| `school/` | `f07-school-curriculum` |
| `settings/` | `f15-admin-ops` |
| `social/` | `f10-chat-social` |

Top-level pages and folders not listed above belong to `owner-admin` (admin) or `owner-web` (web). Unmapped folders found: daybook-admin:top-level (11), daybook-web:top-level (1).

Flutter (`daybook-app`): screens follow the same feature as the web page they mirror; unknown screens belong to `owner-app`.
