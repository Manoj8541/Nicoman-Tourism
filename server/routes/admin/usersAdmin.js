import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAdmin, requireSuperAdmin, cleanupStorageImage } from '../../middleware/auth.js';
import {
  buildQueryReplyEmailHtml,
  buildAccountRestoredEmailHtml,
  generatePermanentDeletionEmailHtml,
} from '../../templates/adminEmails.js';

const router = express.Router();

// ── Admin: Queries (contact form submissions with thread messages & profile enrich) ──
router.get('/admin/queries', requireAdmin, async (_req, res) => {
  let queries = [];
  try {
    const { data: qData, error: qErr } = await supabase
      .from('customer_queries')
      .select('*, query_messages(*)')
      .order('created_at', { ascending: false });

    if (qErr) {
      const { data: plainData } = await supabase
        .from('customer_queries')
        .select('*')
        .order('created_at', { ascending: false });
      queries = plainData || [];
    } else {
      queries = (qData || []).map((q) => ({
        ...q,
        query_messages: (q.query_messages || []).sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        ),
      }));
    }
  } catch {
    const { data: plainData } = await supabase
      .from('customer_queries')
      .select('*')
      .order('created_at', { ascending: false });
    queries = plainData || [];
  }

  try {
    const emails = [...new Set((queries || []).map((q) => q.email?.toLowerCase()).filter(Boolean))];
    const profileMap = {};
    if (emails.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('email, avatar_url, full_name, phone')
        .in('email', emails);
      if (profiles) {
        profiles.forEach((p) => {
          if (p.email) profileMap[p.email.toLowerCase()] = p;
        });
      }
    }

    const enriched = (queries || []).map((q) => {
      const p = profileMap[q.email?.toLowerCase()];
      return {
        ...q,
        avatar_url: p?.avatar_url || null,
        user_phone: p?.phone || q.phone || null,
        user_profile_name: p?.full_name || null,
      };
    });
    res.json(enriched);
  } catch {
    res.json(queries || []);
  }
});

router.put('/admin/queries', requireAdmin, async (req, res) => {
  const id = req.query.id || req.body.id;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  const replyText = req.body.admin_reply || req.body.message || '';
  const status = req.body.status || 'replied';

  if (!replyText.trim()) {
    return res.status(400).json({ error: 'admin_reply is required' });
  }

  try {
    const { data: query, error: fetchErr } = await supabase
      .from('customer_queries')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !query) return res.status(404).json({ error: 'Query not found' });

    let replyToken = query.reply_token;
    if (!replyToken) {
      replyToken = Math.random().toString(36).substring(2, 10);
      await supabase
        .from('customer_queries')
        .update({ reply_token: replyToken })
        .eq('id', id);
    }

    let insertedMessageId = null;
    try {
      const { data: msgData } = await supabase
        .from('query_messages')
        .insert([
          {
            query_id: id,
            sender_type: 'admin',
            message: replyText.trim(),
          },
        ])
        .select()
        .single();
      if (msgData) insertedMessageId = msgData.id;
    } catch (msgErr) {
      console.warn('[admin/queries] query_messages insert warning:', msgErr.message);
    }

    const resendKey = process.env.RESEND_API_KEY;
    const inboundAddress = process.env.RESEND_INBOUND_ADDRESS;

    if (resendKey && query.email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);

        const subjectLine = query.subject
          ? `Re: ${query.subject} [#${replyToken}]`
          : `Re: Your message to Nicoman Tourism [#${replyToken}]`;

        const emailResult = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL,
          reply_to: inboundAddress,
          to: query.email,
          subject: subjectLine,
          html: buildQueryReplyEmailHtml({
            customerName: query.name,
            replyText: replyText.trim(),
            originalMessage: query.message,
            replyToken,
          }),
        });

        if (emailResult?.data?.id && insertedMessageId) {
          await supabase
            .from('query_messages')
            .update({ resend_email_id: emailResult.data.id })
            .eq('id', insertedMessageId);
        }
      } catch (emailErr) {
        console.error('[server:admin/queries] Resend error:', emailErr.message);
      }
    }

    const { data: updated, error: updateErr } = await supabase
      .from('customer_queries')
      .update({
        admin_reply: replyText.trim(),
        status: status || 'replied',
        reply_token: replyToken,
      })
      .eq('id', id)
      .select('*, query_messages(*)')
      .single();

    if (updateErr) return res.status(500).json({ error: updateErr.message });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Admin: Manage Admins (Superadmin only) ────────────────────────────────────
router.get('/admin/manage-admins', requireSuperAdmin, async (_req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['admin', 'superadmin'])
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  const mapped = (data || []).map((a) => ({
    id: a.user_id || a.id,
    user_id: a.user_id || a.id,
    full_name: a.full_name,
    email: a.email,
    phone: a.phone,
    avatar_url: a.avatar_url,
    role: a.role,
    created_at: a.created_at,
  }));
  res.json(mapped);
});

router.get('/admin/user-lookup', requireSuperAdmin, async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email parameter required' });
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('user_id, full_name, email, phone, role, avatar_url, created_at')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error || !profile) return res.status(404).json({ error: 'User not found' });
  res.json(profile);
});

router.post('/admin/manage-admins', requireSuperAdmin, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  const { data: profile, error: findErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  if (findErr || !profile) return res.status(404).json({ error: 'User not found. They must sign up first.' });
  if (profile.role === 'superadmin') return res.status(400).json({ error: 'Cannot modify a superadmin account.' });

  const { error } = await supabase.from('profiles').update({ role: 'admin' }).eq('user_id', profile.user_id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

router.delete('/admin/manage-admins', requireSuperAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', id).maybeSingle();
  if (profile?.role === 'superadmin') return res.status(400).json({ error: 'Cannot demote a superadmin.' });

  const { error } = await supabase.from('profiles').update({ role: 'user' }).eq('user_id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Deleted Accounts / Deleted Profiles ────────────────────────────────
router.get('/admin/deleted-profiles', requireAdmin, async (_req, res) => {
  const { data, error } = await supabase
    .from('deleted_profiles')
    .select('*')
    .order('deleted_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  const mapped = (data || []).map((d) => ({
    id: d.user_id || d.id,
    user_id: d.user_id || d.id,
    email: d.email,
    full_name: d.full_name,
    phone: d.phone,
    role: d.role,
    avatar_url: d.avatar_url,
    deleted_at: d.deleted_at,
    scheduled_purge_at: d.scheduled_purge_at,
    deletion_reason: d.deletion_reason,
    created_at: d.created_at,
  }));
  res.json(mapped);
});

router.post('/admin/deleted-profiles/restore', requireAdmin, async (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'Missing account ID' });

  try {
    let { data: delProf } = await supabase
      .from('deleted_profiles')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();

    if (!delProf) {
      const fallback = await supabase.from('deleted_profiles').select('*').eq('id', id).maybeSingle();
      delProf = fallback.data;
    }

    if (!delProf) {
      return res.status(404).json({ error: 'Deleted account record not found in archive.' });
    }

    const email = delProf.email?.trim().toLowerCase();
    const rawEmail = delProf.email?.trim();
    const targetUserId = delProf.user_id;
    let validAuthUserId = null;

    if (targetUserId) {
      try {
        const { data: authUser } = await supabase.auth.admin.getUserById(targetUserId);
        if (authUser?.user) {
          validAuthUserId = authUser.user.id;
          await supabase.auth.admin.updateUserById(validAuthUserId, { ban_duration: 'none' });
        }
      } catch (e) {
        console.warn('[restore getUserById/unban]:', e.message);
      }
    }

    if (!validAuthUserId && email) {
      try {
        const { data: listRes } = await supabase.auth.admin.listUsers();
        const matched = (listRes?.users || []).find((u) => u.email?.toLowerCase() === email);
        if (matched) {
          validAuthUserId = matched.id;
          await supabase.auth.admin.updateUserById(validAuthUserId, { ban_duration: 'none' });
        }
      } catch (e) {
        console.warn('[restore listUsers/unban]:', e.message);
      }
    }

    if (!validAuthUserId && rawEmail) {
      try {
        const { data: newAuth } = await supabase.auth.admin.createUser({
          email: rawEmail,
          email_confirm: true,
          user_metadata: {
            full_name: delProf.full_name,
            avatar_url: delProf.avatar_url,
          },
        });
        if (newAuth?.user) validAuthUserId = newAuth.user.id;
      } catch (authCreateErr) {
        console.warn('[restore auth user creation]:', authCreateErr.message);
      }
    }

    let existingProfile = null;
    if (validAuthUserId) {
      const { data: byUid } = await supabase.from('profiles').select('*').eq('user_id', validAuthUserId).maybeSingle();
      existingProfile = byUid;
    }
    if (!existingProfile && rawEmail) {
      const { data: byEmail } = await supabase.from('profiles').select('*').eq('email', rawEmail).maybeSingle();
      existingProfile = byEmail;
    }

    const finalUserId = validAuthUserId || existingProfile?.user_id || targetUserId;
    const restorePayload = {
      user_id: finalUserId,
      email: rawEmail || delProf.email,
      full_name: existingProfile?.full_name || delProf.full_name,
      phone: existingProfile?.phone || delProf.phone,
      role: delProf.role || existingProfile?.role || 'user',
      avatar_url: existingProfile?.avatar_url || delProf.avatar_url,
      avatar_path: existingProfile?.avatar_path || delProf.avatar_path || null,
      created_at: delProf.created_at || existingProfile?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const runProfileSave = async (payload) => {
      if (existingProfile) {
        return supabase
          .from('profiles')
          .update({
            user_id: finalUserId,
            full_name: payload.full_name,
            phone: payload.phone,
            role: payload.role,
            avatar_url: payload.avatar_url,
            ...(payload.avatar_path !== undefined ? { avatar_path: payload.avatar_path } : {}),
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', existingProfile.user_id)
          .select()
          .single();
      }
      return supabase.from('profiles').insert([payload]).select().single();
    };

    let { data: restored, error: insErr } = await runProfileSave(restorePayload);
    if (insErr && insErr.message?.includes('avatar_path')) {
      const { avatar_path: _omit, ...legacyPayload } = restorePayload;
      const retryRes = await runProfileSave(legacyPayload);
      restored = retryRes.data;
      insErr = retryRes.error;
    }

    if (insErr) {
      console.error('[restore profile error]:', insErr.message);
      return res.status(500).json({ error: insErr.message });
    }

    // Remove restored entry from deleted_profiles vault
    await supabase.from('deleted_profiles').delete().eq('id', delProf.id);
    if (targetUserId) {
      await supabase.from('deleted_profiles').delete().eq('user_id', targetUserId);
    }
    if (email) {
      await supabase.from('deleted_profiles').delete().ilike('email', email);
    }

    // Relink historical activity (covers both same/new user_id and any older SET NULL rows by email) & unhide feedback
    try {
      const relinkOps = [];
      if (targetUserId && finalUserId && targetUserId !== finalUserId) {
        relinkOps.push(
          supabase.from('bookings').update({ user_id: finalUserId }).eq('user_id', targetUserId),
          supabase.from('ferry_bookings').update({ user_id: finalUserId }).eq('user_id', targetUserId),
          supabase.from('rental_bookings').update({ user_id: finalUserId }).eq('user_id', targetUserId),
          supabase.from('customer_queries').update({ user_id: finalUserId }).eq('user_id', targetUserId),
          supabase.from('feedback').update({ user_id: finalUserId, hidden: false }).eq('user_id', targetUserId)
        );
      }
      if (finalUserId) {
        relinkOps.push(
          supabase.from('feedback').update({ hidden: false }).eq('user_id', finalUserId)
        );
      }
      if (rawEmail && finalUserId) {
        relinkOps.push(
          supabase.from('bookings').update({ user_id: finalUserId }).is('user_id', null).ilike('guest_email', rawEmail),
          supabase.from('ferry_bookings').update({ user_id: finalUserId }).is('user_id', null).ilike('passenger_email', rawEmail),
          supabase.from('rental_bookings').update({ user_id: finalUserId }).is('user_id', null).ilike('driver_email', rawEmail),
          supabase.from('customer_queries').update({ user_id: finalUserId }).is('user_id', null).ilike('email', rawEmail),
          supabase.from('feedback').update({ user_id: finalUserId, hidden: false }).is('user_id', null).ilike('email', rawEmail),
          supabase.from('feedback').update({ hidden: false }).ilike('email', rawEmail)
        );
      }
      if (relinkOps.length > 0) {
        await Promise.all(relinkOps);
      }
    } catch (linkErr) {
      console.warn('[restore history relink]:', linkErr.message);
    }

    const origin = req.headers.origin || 'https://nicoman-tourism.vercel.app';
    let recoveryLink = null;
    try {
      const { data: linkData } = await supabase.auth.admin.generateLink({
        type: 'recovery',
        email: delProf.email,
        options: { redirectTo: `${origin}/reset-password` },
      });
      if (linkData?.properties?.action_link) recoveryLink = linkData.properties.action_link;
    } catch (linkErr) {
      console.warn('[restore generateLink warning]:', linkErr.message);
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && delProf.email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);
        const actionUrl = recoveryLink || `${origin}/reset-password`;

        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL,
          to: delProf.email,
          subject: 'Your Nicoman Tourism Account Has Been Restored! 🌴',
          html: buildAccountRestoredEmailHtml({
            fullName: delProf.full_name,
            email: delProf.email,
            actionUrl,
          }),
        });
        console.log(`[restore] Sent account restoration email to ${delProf.email}`);
      } catch (emailErr) {
        console.warn('[restore email notification warning]:', emailErr.message);
      }
    }

    res.json({
      success: true,
      message: `Account ${delProf.email} restored successfully! Password recovery link sent to user.`,
      recovery_link: recoveryLink,
      data: restored,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/deleted-profiles/purge', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing account ID' });

  try {
    let { data: delProf } = await supabase
      .from('deleted_profiles')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();

    if (!delProf) {
      const fallback = await supabase.from('deleted_profiles').select('*').eq('id', id).maybeSingle();
      delProf = fallback.data;
    }

    if (!delProf) {
      const fromProfiles = await supabase
        .from('profiles')
        .select('*')
        .or(`user_id.eq.${id},id.eq.${id}`)
        .maybeSingle();
      if (fromProfiles?.data) delProf = fromProfiles.data;
    }

    let email = delProf?.email?.trim().toLowerCase();
    let fullName = delProf?.full_name?.trim() || 'Traveler';
    let targetUserId = delProf?.user_id || id;

    // Clean up stored avatar image ONLY on permanent purge
    const avatarToRemove = delProf?.avatar_path || delProf?.avatar_url;
    if (avatarToRemove) {
      await cleanupStorageImage(avatarToRemove, 'avatars');
    }

    await Promise.all([
      supabase.from('deleted_profiles').delete().eq('user_id', targetUserId),
      supabase.from('deleted_profiles').delete().eq('id', id),
      supabase.from('profiles').delete().eq('user_id', targetUserId),
      supabase.from('profiles').delete().eq('id', id),
      supabase.from('customer_queries').delete().eq('user_id', targetUserId),
      supabase.from('feedback').delete().eq('user_id', targetUserId),
      supabase.from('bookings').delete().eq('user_id', targetUserId),
      supabase.from('ferry_bookings').delete().eq('user_id', targetUserId),
      supabase.from('rental_bookings').delete().eq('user_id', targetUserId),
    ]);

    if (email) {
      await Promise.all([
        supabase.from('deleted_profiles').delete().ilike('email', email),
        supabase.from('profiles').delete().ilike('email', email),
        supabase.from('customer_queries').delete().ilike('email', email),
        supabase.from('feedback').delete().ilike('email', email),
        supabase.from('bookings').delete().ilike('guest_email', email),
        supabase.from('ferry_bookings').delete().ilike('passenger_email', email),
        supabase.from('rental_bookings').delete().ilike('driver_email', email),
      ]);
    }

    try {
      await supabase.auth.admin.deleteUser(targetUserId);
    } catch {
      // Ignored if auth record was already removed
    }

    let emailSent = false;
    const purgeDateFormatted = new Date().toUTCString();
    const cleanId = (targetUserId || 'SEC').toString().replace(/[^a-zA-Z0-9]/g, '').substring(0, 8).toUpperCase();
    let purgeRef = `PURGE-${cleanId}-${Date.now().toString(36).toUpperCase()}`;

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    if (resendKey && fromEmail && email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);

        await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: 'Security Notice: Your Account & Data Have Been Permanently Deleted · Nicoman Tourism',
          html: generatePermanentDeletionEmailHtml({
            fullName,
            email,
            purgeRef,
            purgeDateFormatted,
          }),
        });
        emailSent = true;
        console.log(`[admin/purge] Sent data erasure confirmation email to ${email} (Ref: ${purgeRef})`);
      } catch (emailErr) {
        console.error('[admin/purge] Resend error during account purge notification:', emailErr.message);
      }
    }

    const responsePayload = {
      success: true,
      message: `Account permanently purged from all database tables.${emailSent ? ' Security confirmation email sent.' : ''}`,
      email_sent: emailSent,
      purge_ref: purgeRef,
    };

    email = null;
    fullName = null;
    delProf = null;
    targetUserId = null;
    purgeRef = null;

    res.json(responsePayload);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
