import cron from 'node-cron';
import { db } from '../db/init';
import { publishInstagramPost } from './social/instagram';
import { publishFacebookPost } from './social/facebook';
import { publishTwitterPost } from './social/twitter';
import { publishLinkedInPost } from './social/linkedin';

const MAX_RETRIES = parseInt(process.env.MAX_RETRIES || '3');

export const startScheduler = () => {
  // Run every minute to check for posts to publish
  cron.schedule('* * * * *', async () => {
    try {
      await processScheduledPosts();
    } catch (error) {
      console.error('Scheduler error:', error);
    }
  });

  console.log('📅 Scheduler started - checking every minute');
};

const processScheduledPosts = async () => {
  const now = Date.now();

  // Get all pending posts that are due for publication
  const duePosts: any[] = db
    .prepare(`
      SELECT id, user_id, title, content, platforms, media, hashtags, retry_count
      FROM posts
      WHERE status = 'pending' AND scheduled_date <= ? AND retry_count < ?
      ORDER BY scheduled_date ASC
      LIMIT 10
    `)
    .all(now, MAX_RETRIES);

  if (duePosts.length === 0) {
    return;
  }

  console.log(`📤 Processing ${duePosts.length} scheduled posts...`);

  for (const post of duePosts) {
    await processPost(post);
  }
};

const processPost = async (post: any) => {
  try {
    // Mark as processing
    db.prepare('UPDATE posts SET status = ? WHERE id = ?').run('processing', post.id);

    const platforms = JSON.parse(post.platforms);
    const media = post.media ? JSON.parse(post.media) : [];

    let allSucceeded = true;
    const errors: string[] = [];

    // Get user's social accounts
    const accounts: any[] = db
      .prepare(`
        SELECT id, platform, account_id, access_token
        FROM social_accounts
        WHERE user_id = ? AND is_active = 1
      `)
      .all(post.user_id);

    for (const platform of platforms) {
      const account = accounts.find(a => a.platform === platform.type);

      if (!account) {
        errors.push(`No ${platform.type} account connected`);
        allSucceeded = false;
        continue;
      }

      try {
        let result;

        switch (platform.type) {
          case 'instagram':
            if (media.length === 0) {
              throw new Error('Instagram requires at least one image');
            }
            result = await publishInstagramPost(
              account.access_token,
              account.account_id,
              media[0],
              post.content
            );
            break;

          case 'facebook':
            result = await publishFacebookPost(
              account.access_token,
              account.account_id,
              post.content,
              media[0]
            );
            break;

          case 'twitter':
            result = await publishTwitterPost(account.access_token, post.content);
            break;

          case 'linkedin':
            result = await publishLinkedInPost(
              account.access_token,
              account.account_id,
              post.content
            );
            break;

          default:
            throw new Error(`Unsupported platform: ${platform.type}`);
        }

        // Update platform status
        db.prepare(`
          UPDATE post_platforms
          SET status = ?, platform_post_id = ?, published_at = ?
          WHERE post_id = ? AND platform = ?
        `).run('published', result.id, Date.now(), post.id, platform.type);

        console.log(`✅ Published to ${platform.type}: ${result.id}`);
      } catch (error: any) {
        console.error(`❌ Failed to publish to ${platform.type}:`, error.message);
        allSucceeded = false;
        errors.push(`${platform.type}: ${error.message}`);

        // Update platform status
        db.prepare(`
          UPDATE post_platforms
          SET status = ?, error_message = ?
          WHERE post_id = ? AND platform = ?
        `).run('failed', error.message, post.id, platform.type);
      }
    }

    // Update post status
    if (allSucceeded) {
      db.prepare(`
        UPDATE posts
        SET status = ?, published_date = ?, updated_at = ?
        WHERE id = ?
      `).run('published', Date.now(), Date.now(), post.id);

      console.log(`✅ Post "${post.title}" published successfully`);
    } else {
      const shouldRetry = post.retry_count < MAX_RETRIES - 1;

      db.prepare(`
        UPDATE posts
        SET status = ?, last_error = ?, retry_count = retry_count + 1, updated_at = ?
        WHERE id = ?
      `).run(
        shouldRetry ? 'pending' : 'failed',
        errors.join('; '),
        Date.now(),
        post.id
      );

      if (shouldRetry) {
        console.log(`⚠️ Post "${post.title}" will be retried (attempt ${post.retry_count + 2}/${MAX_RETRIES})`);
      } else {
        console.log(`❌ Post "${post.title}" failed after ${MAX_RETRIES} attempts`);
      }
    }
  } catch (error: any) {
    console.error(`❌ Error processing post ${post.id}:`, error.message);

    db.prepare(`
      UPDATE posts
      SET status = ?, last_error = ?, updated_at = ?
      WHERE id = ?
    `).run('failed', error.message, Date.now(), post.id);
  }
};