import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Chip, Divider, HelperText, Modal, OptionCard, TabBar, Tag, TextField, type TabKey } from '@/components/ui';
import { Palette, Spacing, Typography } from '@/constants/theme';

// 공통 컴포넌트 확인용 화면 (/ui-preview). 정상·에러·비활성 케이스를 한 번에 본다.
const STORES = ['Woolworths', 'Coles', 'ALDI'];
const DONENESS = [
  { title: 'Rare', subtitle: '50°C inside' },
  { title: 'Medium Rare', subtitle: '54°C inside' },
  { title: 'Medium', subtitle: '60°C inside' },
];

export default function UiPreview() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stores, setStores] = useState<string[]>(['Coles']);
  const [doneness, setDoneness] = useState('Medium Rare');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<TabKey>('home');
  const [scans, setScans] = useState(0);

  const emailError = email.length > 0 && !/^\S+@\S+\.\S+$/.test(email) ? 'Please enter a valid email.' : undefined;
  const toggleStore = (s: string) => setStores((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Button">
          <Button
            label="Log In"
            loading={loading}
            onPress={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1200);
            }}
          />
          <Button label="Log In" disabled />
          <Button label="Continue with Google" variant="secondary" />
          <Button label="Continue with Google" variant="secondary" disabled />
          <Button label="Log In" variant="dark" />
          <View style={styles.row}>
            <Button label="Add" size="small" icon="plus" />
            <Button label="Add" size="small" variant="secondary" />
            <Button label="Add" size="small" variant="dark" icon="plus" />
            <Button label="Add" size="small" disabled />
          </View>
        </Section>

        <Section title="Text Field">
          <TextField
            icon="mail"
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            error={emailError}
          />
          <TextField icon="lock" placeholder="Password" value={password} onChangeText={setPassword} secure />
          <TextField icon="lock" placeholder="Password" value="wrongpass" secure error="Wrong password." />
          <TextField icon="user" placeholder="User name" helperText="You can change it later." />
          <TextField icon="user" placeholder="Disabled" editable={false} />
        </Section>

        <Section title="Helper Text · Divider">
          <HelperText text="Set from your phone language. Change it anytime." />
          <HelperText type="success" text="Email verified." />
          <HelperText type="error" text="Passwords don't match." />
          <Divider label="or Continue with" />
        </Section>

        <Section title="Chip · Tag">
          <View style={styles.row}>
            {STORES.map((s) => (
              <Chip key={s} label={s} badge selected={stores.includes(s)} onPress={() => toggleStore(s)} />
            ))}
          </View>
          <View style={styles.row}>
            <Tag label="8+ characters" />
            <Tag label="Easy" type="success" />
            <Tag label="Medium" type="brand" />
            <Tag label="15 min" type="white" showIcon={false} />
          </View>
        </Section>

        <Section title="Card">
          {DONENESS.map((d) => (
            <OptionCard
              key={d.title}
              title={d.title}
              subtitle={d.subtitle}
              selected={doneness === d.title}
              onPress={() => setDoneness(d.title)}
            />
          ))}
        </Section>

        <Section title={`Tab Bar (scan ${scans})`}>
          <TabBar activeTab={tab} onTabPress={setTab} onScanPress={() => setScans((n) => n + 1)} />
        </Section>

        <Section title="Modal">
          <Button label="Open modal" variant="secondary" onPress={() => setModalOpen(true)} />
        </Section>
      </ScrollView>

      <Modal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Continue as Guest?"
        description="Explore MEATI without an account. Some features need a free account."
        actions={
          <>
            <Button label="Create Account" onPress={() => setModalOpen(false)} />
            <Button label="Continue as Guest" variant="secondary" onPress={() => setModalOpen(false)} />
          </>
        }
      />
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bgCanvas },
  content: { padding: Spacing.xl, gap: Spacing.xxl },
  section: { gap: Spacing.md },
  sectionTitle: { ...Typography.heading18Bold, color: Palette.textPrimary },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
